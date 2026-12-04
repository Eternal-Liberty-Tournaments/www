package com.eternalliberty.backend.application.usecase

import com.eternalliberty.backend.application.port.AccountStore
import com.eternalliberty.backend.application.port.AuthStateStore
import com.eternalliberty.backend.application.port.ExternalIdentity
import com.eternalliberty.backend.application.port.IdentityProvider
import com.eternalliberty.backend.application.port.LoginAttempt
import com.eternalliberty.shared.domain.model.Profile
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import kotlinx.coroutines.test.runTest
import java.net.URI
import java.time.Clock
import java.time.Duration
import java.time.Instant
import java.time.ZoneOffset
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

class SignInUseCasesTest {

    private class MutableClock(var now: Instant) : Clock() {
        override fun instant() = now
        override fun getZone() = ZoneOffset.UTC
        override fun withZone(zone: java.time.ZoneId?) = this
    }

    private class FakeProvider(var identity: Outcome<ExternalIdentity>) : IdentityProvider {
        override val id = "google"
        var lastVerifier: String? = null
        override fun authorizationUrl(state: String, codeChallenge: String, redirectUri: String) =
            "https://provider.test/authorize?state=$state&challenge=$codeChallenge&redirect=$redirectUri"
        override suspend fun exchange(code: String, codeVerifier: String, redirectUri: String): Outcome<ExternalIdentity> {
            lastVerifier = codeVerifier
            return identity
        }
    }

    private class FakeAccounts : AccountStore {
        val identities = mutableMapOf<Pair<String, String>, String>()
        val names = mutableMapOf<String, String>()
        override suspend fun userIdForIdentity(provider: String, subject: String) = Outcome.Success(identities[provider to subject])
        override suspend fun createUser(identity: ExternalIdentity): Outcome<String> {
            val id = "u${identities.size + 1}"
            identities[identity.provider to identity.subject] = id
            names[id] = identity.displayName ?: "Player"
            return Outcome.Success(id)
        }
        override suspend fun refreshIdentity(identity: ExternalIdentity) = Outcome.Success(Unit)
        override suspend fun profile(userId: String): Outcome<Profile> =
            names[userId]?.let { Outcome.Success(Profile(userId, it, null, null, emptySet(), listOf("google"))) }
                ?: Outcome.Failure(DomainError.NotFound)
        override suspend fun updateDisplayName(userId: String, displayName: String) = Outcome.Success(Unit).also { names[userId] = displayName }
        override suspend fun deleteUser(userId: String) = Outcome.Success(Unit).also { names.remove(userId) }
    }

    private class FakeState : AuthStateStore {
        val attempts = mutableMapOf<String, LoginAttempt>()
        val codes = mutableMapOf<String, Pair<String, Instant>>()
        val sessions = mutableMapOf<String, Pair<String, Instant>>()
        override suspend fun saveAttempt(attempt: LoginAttempt) = Outcome.Success(Unit).also { attempts[attempt.state] = attempt }
        override suspend fun takeAttempt(state: String) = Outcome.Success(attempts.remove(state))
        override suspend fun saveLoginCode(codeHash: String, userId: String, expiresAt: Instant) =
            Outcome.Success(Unit).also { codes[codeHash] = userId to expiresAt }
        override suspend fun takeLoginCode(codeHash: String, now: Instant) =
            Outcome.Success(codes.remove(codeHash)?.takeIf { it.second.isAfter(now) }?.first)
        override suspend fun createSession(tokenHash: String, userId: String, expiresAt: Instant) =
            Outcome.Success(Unit).also { sessions[tokenHash] = userId to expiresAt }
        override suspend fun userIdForSession(tokenHash: String, now: Instant) =
            Outcome.Success(sessions[tokenHash]?.takeIf { it.second.isAfter(now) }?.first)
        override suspend fun deleteSession(tokenHash: String) = Outcome.Success(Unit).also { sessions.remove(tokenHash) }
    }

    private val clock = MutableClock(Instant.parse("2026-12-04T18:00:00Z"))
    private var counter = 0
    private val provider = FakeProvider(Outcome.Success(ExternalIdentity("google", "sub-1", "a@b.com", true, "Andre", null)))
    private val accounts = FakeAccounts()
    private val state = FakeState()
    private val signIn = SignInUseCases(
        providers = mapOf("google" to provider),
        accounts = accounts,
        state = state,
        publicUrl = "https://api.test",
        allowedReturnPrefixes = listOf("https://site.test", "eternalliberty:"),
        secrets = { "secret${++counter}" },
        clock = clock,
    )

    private fun query(url: String, key: String) =
        URI(url).rawQuery.split('&').map { it.split('=') }.first { it[0] == key }[1]

    private suspend fun signInAndGetCode(): String {
        val url = (signIn.start("google", "https://site.test/auth/callback/") as Outcome.Success).value
        val done = signIn.complete("google", query(url, "state"), "auth-code", null)
        return query(assertIs<SignInUseCases.Completion.Redirect>(done).url, "login_code")
    }

    @Test
    fun `full sign-in creates a user and returns a working session`() = runTest {
        val code = signInAndGetCode()
        val (token, profile) = (signIn.exchangeLoginCode(code) as Outcome.Success).value

        assertEquals("Andre", profile.displayName)
        assertEquals(profile.userId, signIn.authenticate(token))
        assertEquals("secret2", provider.lastVerifier, "PKCE verifier from start() is sent with the exchange")
    }

    @Test
    fun `signing in again finds the same user`() = runTest {
        val first = (signIn.exchangeLoginCode(signInAndGetCode()) as Outcome.Success).value.second
        val second = (signIn.exchangeLoginCode(signInAndGetCode()) as Outcome.Success).value.second
        assertEquals(first.userId, second.userId)
        assertEquals(1, accounts.identities.size)
    }

    @Test
    fun `login codes and attempts work only once`() = runTest {
        val url = (signIn.start("google", "https://site.test/") as Outcome.Success).value
        val stateParam = query(url, "state")
        val code = query((signIn.complete("google", stateParam, "c", null) as SignInUseCases.Completion.Redirect).url, "login_code")

        assertEquals(SignInUseCases.Completion.InvalidAttempt, signIn.complete("google", stateParam, "c", null))
        assertIs<Outcome.Success<*>>(signIn.exchangeLoginCode(code))
        assertEquals(Outcome.Failure(DomainError.Unauthorized), signIn.exchangeLoginCode(code))
    }

    @Test
    fun `expired login codes and sessions are rejected`() = runTest {
        val code = signInAndGetCode()
        clock.now += Duration.ofMinutes(5)
        assertEquals(Outcome.Failure(DomainError.Unauthorized), signIn.exchangeLoginCode(code))

        val (token, _) = (signIn.exchangeLoginCode(signInAndGetCode()) as Outcome.Success).value
        clock.now += SignInUseCases.SESSION_TTL + Duration.ofSeconds(1)
        assertNull(signIn.authenticate(token))
    }

    @Test
    fun `only allowed return addresses are accepted`() = runTest {
        assertTrue(signIn.isAllowedReturn("https://site.test/profile/"))
        assertTrue(signIn.isAllowedReturn("eternalliberty://auth"))
        assertEquals(false, signIn.isAllowedReturn("https://site.test.evil.com/"))
        assertEquals(false, signIn.isAllowedReturn("https://evil.com/?https://site.test/"))
        assertEquals(Outcome.Failure(DomainError.Unauthorized), signIn.start("google", "https://evil.com/"))
    }

    @Test
    fun `cancelling at the provider returns with an error instead of a code`() = runTest {
        val url = (signIn.start("google", "https://site.test/auth/callback/") as Outcome.Success).value
        val done = signIn.complete("google", query(url, "state"), null, "access_denied")
        assertEquals("https://site.test/auth/callback/?login_error=cancelled", (done as SignInUseCases.Completion.Redirect).url)
    }

    @Test
    fun `signing out ends the session`() = runTest {
        val (token, _) = (signIn.exchangeLoginCode(signInAndGetCode()) as Outcome.Success).value
        signIn.signOut(token)
        assertNull(signIn.authenticate(token))
    }

    @Test
    fun `display names are trimmed and validated`() = runTest {
        val userId = (signIn.exchangeLoginCode(signInAndGetCode()) as Outcome.Success).value.second.userId
        val profiles = ProfileUseCases(accounts)
        assertEquals("Tyler", (profiles.rename(userId, "  Tyler ") as Outcome.Success).value.displayName)
        assertIs<Outcome.Failure>(profiles.rename(userId, "   "))
        assertIs<Outcome.Failure>(profiles.rename(userId, "x".repeat(61)))
    }
}
