package com.eternalliberty.backend.application.usecase

import com.eternalliberty.backend.application.port.AccountStore
import com.eternalliberty.backend.application.port.AuthStateStore
import com.eternalliberty.backend.application.port.IdentityProvider
import com.eternalliberty.backend.application.port.LoginAttempt
import com.eternalliberty.shared.domain.model.Profile
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Clock
import java.time.Duration
import java.time.Instant
import java.util.Base64

/** Random, URL-safe secrets (state, PKCE verifier, login codes, session tokens). Replaceable in tests. */
fun interface SecretGenerator {
    fun next(): String

    companion object {
        private val random = SecureRandom()
        val Secure = SecretGenerator {
            ByteArray(32).also(random::nextBytes).let { Base64.getUrlEncoder().withoutPadding().encodeToString(it) }
        }
    }
}

internal fun sha256(value: String): String =
    MessageDigest.getInstance("SHA-256").digest(value.toByteArray()).joinToString("") { "%02x".format(it) }

internal fun pkceChallenge(verifier: String): String =
    Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray()))

/**
 * Sign-in with external providers, then our own sessions.
 *
 * 1. [start]: remember a login attempt and send the person to the provider.
 * 2. [complete]: the provider sends them back; find or create their user and hand the site/app a one-time login code
 *    (in the redirect URL, so tokens never appear in URLs or browser history).
 * 3. [exchangeLoginCode]: the site/app trades that code for a session token.
 */
class SignInUseCases(
    private val providers: Map<String, IdentityProvider>,
    private val accounts: AccountStore,
    private val state: AuthStateStore,
    /** Absolute URL of this API, e.g. https://api.eternal-liberty.com (provider callbacks come back here). */
    private val publicUrl: String,
    /** Where sign-in may return to: site origins (https://…) and app deep-link schemes (eternalliberty://). */
    private val allowedReturnPrefixes: List<String>,
    private val secrets: SecretGenerator = SecretGenerator.Secure,
    private val clock: Clock = Clock.systemUTC(),
) {
    val availableProviders: List<String> get() = providers.keys.sorted()

    fun redirectUri(providerId: String) = "${publicUrl.trimEnd('/')}/auth/$providerId/callback"

    fun isAllowedReturn(returnTo: String): Boolean = allowedReturnPrefixes.any { prefix ->
        val base = prefix.trimEnd('/')
        returnTo == base || returnTo.startsWith("$base/") || (base.endsWith(":") && returnTo.startsWith(base))
    }

    /** Returns the provider URL to send the person to. */
    suspend fun start(providerId: String, returnTo: String): Outcome<String> {
        val provider = providers[providerId] ?: return Outcome.Failure(DomainError.NotFound)
        if (!isAllowedReturn(returnTo)) return Outcome.Failure(DomainError.Unauthorized)
        val attempt = LoginAttempt(
            state = secrets.next(),
            provider = providerId,
            codeVerifier = secrets.next(),
            returnTo = returnTo,
            expiresAt = clock.instant() + ATTEMPT_TTL,
        )
        return when (val saved = state.saveAttempt(attempt)) {
            is Outcome.Failure -> saved
            is Outcome.Success -> Outcome.Success(
                provider.authorizationUrl(attempt.state, pkceChallenge(attempt.codeVerifier), redirectUri(providerId))
            )
        }
    }

    sealed interface Completion {
        /** Send the person here (return URL + login_code, or + login_error). */
        data class Redirect(val url: String) : Completion

        /** Unknown or expired attempt: there is nowhere safe to send them back to. */
        data object InvalidAttempt : Completion
    }

    suspend fun complete(providerId: String, stateParam: String?, code: String?, providerError: String?): Completion {
        val attempt = stateParam?.let { (state.takeAttempt(it) as? Outcome.Success)?.value }
        if (attempt == null || attempt.provider != providerId || attempt.expiresAt < clock.instant()) return Completion.InvalidAttempt
        fun fail(reason: String) = Completion.Redirect(attempt.returnTo.withQuery("login_error", reason))

        if (providerError != null || code == null) return fail("cancelled")
        val provider = providers[providerId] ?: return fail("unavailable")

        val identity = when (val r = provider.exchange(code, attempt.codeVerifier, redirectUri(providerId))) {
            is Outcome.Failure -> return fail("provider")
            is Outcome.Success -> r.value
        }
        val userId = when (val existing = accounts.userIdForIdentity(identity.provider, identity.subject)) {
            is Outcome.Failure -> return fail("server")
            is Outcome.Success -> existing.value?.also { accounts.refreshIdentity(identity) }
                ?: when (val created = accounts.createUser(identity)) {
                    is Outcome.Failure -> return fail("server")
                    is Outcome.Success -> created.value
                }
        }
        val loginCode = secrets.next()
        if (state.saveLoginCode(sha256(loginCode), userId, clock.instant() + LOGIN_CODE_TTL) is Outcome.Failure) return fail("server")
        return Completion.Redirect(attempt.returnTo.withQuery("login_code", loginCode))
    }

    /** One-time login code → session token + profile. */
    suspend fun exchangeLoginCode(code: String): Outcome<Pair<String, Profile>> {
        val userId = when (val r = state.takeLoginCode(sha256(code), clock.instant())) {
            is Outcome.Failure -> return r
            is Outcome.Success -> r.value ?: return Outcome.Failure(DomainError.Unauthorized)
        }
        val token = secrets.next()
        state.createSession(sha256(token), userId, clock.instant() + SESSION_TTL).let { if (it is Outcome.Failure) return it }
        return when (val profile = accounts.profile(userId)) {
            is Outcome.Failure -> profile
            is Outcome.Success -> Outcome.Success(token to profile.value)
        }
    }

    /** Bearer token → user id, or null when missing, unknown or expired. */
    suspend fun authenticate(token: String?): String? {
        if (token.isNullOrBlank()) return null
        return (state.userIdForSession(sha256(token), clock.instant()) as? Outcome.Success)?.value
    }

    suspend fun signOut(token: String): Outcome<Unit> = state.deleteSession(sha256(token))

    companion object {
        val ATTEMPT_TTL: Duration = Duration.ofMinutes(10)
        val LOGIN_CODE_TTL: Duration = Duration.ofMinutes(2)
        val SESSION_TTL: Duration = Duration.ofDays(90)
    }
}

/** What a signed-in person can do with their own account. */
class ProfileUseCases(private val accounts: AccountStore) {
    suspend fun get(userId: String): Outcome<Profile> = accounts.profile(userId)

    suspend fun rename(userId: String, displayName: String): Outcome<Profile> {
        val name = displayName.trim()
        if (name.isEmpty() || name.length > MAX_NAME) return Outcome.Failure(DomainError.Unknown("invalid_display_name"))
        return when (val r = accounts.updateDisplayName(userId, name)) {
            is Outcome.Failure -> r
            is Outcome.Success -> accounts.profile(userId)
        }
    }

    suspend fun delete(userId: String): Outcome<Unit> = accounts.deleteUser(userId)

    companion object { const val MAX_NAME = 60 }
}

private fun String.withQuery(key: String, value: String): String {
    val fragment = substringAfter('#', "").let { if (it.isEmpty()) "" else "#$it" }
    val base = substringBefore('#')
    val sep = if ('?' in base) '&' else '?'
    return "$base$sep$key=${java.net.URLEncoder.encode(value, Charsets.UTF_8)}$fragment"
}
