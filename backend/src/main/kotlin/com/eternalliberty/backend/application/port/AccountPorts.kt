package com.eternalliberty.backend.application.port

import com.eternalliberty.shared.domain.model.Profile
import com.eternalliberty.shared.domain.result.Outcome
import java.time.Instant

/** Who a sign-in provider says the person is. `subject` is the provider's permanent id for them. */
data class ExternalIdentity(
    val provider: String,
    val subject: String,
    val email: String?,
    val emailVerified: Boolean,
    val displayName: String?,
    val avatarUrl: String?,
)

/** A standard OpenID Connect sign-in provider (Google today, TopDeck once approved, Apple for iOS). */
interface IdentityProvider {
    /** Stable id used in URLs and the database: "google", "topdeck", … */
    val id: String

    fun authorizationUrl(state: String, codeChallenge: String, redirectUri: String): String

    /** Trades the authorization code for the person's identity. */
    suspend fun exchange(code: String, codeVerifier: String, redirectUri: String): Outcome<ExternalIdentity>
}

/** A sign-in in progress, between leaving for the provider and coming back. */
data class LoginAttempt(val state: String, val provider: String, val codeVerifier: String, val returnTo: String, val expiresAt: Instant)

/** Users, their linked sign-in identities and roles. */
interface AccountStore {
    suspend fun userIdForIdentity(provider: String, subject: String): Outcome<String?>

    /** Creates a user with this identity as its first sign-in method; returns the new user id. */
    suspend fun createUser(identity: ExternalIdentity): Outcome<String>

    /** Refreshes the email/avatar the provider reports, without touching the display name the person chose. */
    suspend fun refreshIdentity(identity: ExternalIdentity): Outcome<Unit>

    suspend fun profile(userId: String): Outcome<Profile>

    suspend fun updateDisplayName(userId: String, displayName: String): Outcome<Unit>

    /** Deletes the user and everything linked to it (identities, roles, sessions). */
    suspend fun deleteUser(userId: String): Outcome<Unit>
}

/** Short-lived sign-in state and long-lived sessions. Only hashes of codes and tokens are stored. */
interface AuthStateStore {
    suspend fun saveAttempt(attempt: LoginAttempt): Outcome<Unit>

    /** Returns and deletes the attempt (single use). */
    suspend fun takeAttempt(state: String): Outcome<LoginAttempt?>

    suspend fun saveLoginCode(codeHash: String, userId: String, expiresAt: Instant): Outcome<Unit>

    /** Returns the user for an unexpired code and deletes it (single use). */
    suspend fun takeLoginCode(codeHash: String, now: Instant): Outcome<String?>

    suspend fun createSession(tokenHash: String, userId: String, expiresAt: Instant): Outcome<Unit>

    suspend fun userIdForSession(tokenHash: String, now: Instant): Outcome<String?>

    suspend fun deleteSession(tokenHash: String): Outcome<Unit>
}
