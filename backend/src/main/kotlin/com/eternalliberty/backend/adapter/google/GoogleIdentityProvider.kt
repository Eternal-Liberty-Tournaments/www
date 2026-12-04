package com.eternalliberty.backend.adapter.google

import com.eternalliberty.backend.adapter.oidc.IdTokenClaims
import com.eternalliberty.backend.adapter.oidc.OidcTokenResponse
import com.eternalliberty.backend.adapter.oidc.decodeIdTokenClaims
import com.eternalliberty.backend.application.port.ExternalIdentity
import com.eternalliberty.backend.application.port.IdentityProvider
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.forms.submitForm
import io.ktor.http.URLBuilder
import io.ktor.http.isSuccess
import io.ktor.http.parameters
import kotlinx.coroutines.CancellationException
import org.slf4j.LoggerFactory
import java.time.Clock

/**
 * "Continue with Google" (OpenID Connect, authorization code + PKCE).
 *
 * The ID token comes straight from Google's token endpoint over TLS in exchange for our client secret, so per
 * OpenID Connect Core §3.1.3.7 we check its issuer, audience and expiry without fetching Google's signing keys.
 */
class GoogleIdentityProvider(
    private val http: HttpClient,
    private val clientId: String,
    private val clientSecret: String,
    private val clock: Clock = Clock.systemUTC(),
) : IdentityProvider {
    override val id = "google"
    private val log = LoggerFactory.getLogger(GoogleIdentityProvider::class.java)

    override fun authorizationUrl(state: String, codeChallenge: String, redirectUri: String): String =
        URLBuilder(AUTHORIZE_URL).apply {
            parameters.append("client_id", clientId)
            parameters.append("redirect_uri", redirectUri)
            parameters.append("response_type", "code")
            parameters.append("scope", "openid email profile")
            parameters.append("state", state)
            parameters.append("code_challenge", codeChallenge)
            parameters.append("code_challenge_method", "S256")
            parameters.append("prompt", "select_account")
        }.buildString()

    override suspend fun exchange(code: String, codeVerifier: String, redirectUri: String): Outcome<ExternalIdentity> = try {
        val response = http.submitForm(
            url = TOKEN_URL,
            formParameters = parameters {
                append("code", code)
                append("client_id", clientId)
                append("client_secret", clientSecret)
                append("redirect_uri", redirectUri)
                append("grant_type", "authorization_code")
                append("code_verifier", codeVerifier)
            },
        )
        if (!response.status.isSuccess()) {
            log.warn("Google token exchange failed: {}", response.status)
            Outcome.Failure(DomainError.Unauthorized)
        } else {
            val claims = decodeIdTokenClaims(response.body<OidcTokenResponse>().idToken)
            toIdentity(claims)
        }
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        log.warn("Google sign-in failed", e)
        Outcome.Failure(DomainError.Network)
    }

    internal fun toIdentity(claims: IdTokenClaims?): Outcome<ExternalIdentity> {
        if (claims == null || claims.iss !in ISSUERS || claims.aud != clientId || claims.exp < clock.instant().epochSecond) {
            return Outcome.Failure(DomainError.Unauthorized)
        }
        return Outcome.Success(
            ExternalIdentity(
                provider = id,
                subject = claims.sub,
                email = claims.email,
                emailVerified = claims.emailVerified == true,
                displayName = claims.name,
                avatarUrl = claims.picture,
            )
        )
    }

    private companion object {
        const val AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth"
        const val TOKEN_URL = "https://oauth2.googleapis.com/token"
        val ISSUERS = setOf("https://accounts.google.com", "accounts.google.com")
    }
}
