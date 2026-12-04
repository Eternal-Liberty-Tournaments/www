package com.eternalliberty.backend.adapter.google

import com.eternalliberty.backend.adapter.oidc.decodeIdTokenClaims
import com.eternalliberty.shared.domain.result.Outcome
import io.ktor.client.HttpClient
import java.net.URI
import java.time.Clock
import java.time.Instant
import java.time.ZoneOffset
import java.util.Base64
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs
import kotlin.test.assertNull
import kotlin.test.assertTrue

class GoogleIdentityProviderTest {
    private val now = Instant.parse("2026-12-04T18:00:00Z")
    private val google = GoogleIdentityProvider(HttpClient(), "client-123", "secret", Clock.fixed(now, ZoneOffset.UTC))

    private fun idToken(json: String) =
        "e30." + Base64.getUrlEncoder().withoutPadding().encodeToString(json.toByteArray()) + ".sig"

    private fun claims(iss: String = "https://accounts.google.com", aud: String = "client-123", exp: Long = now.epochSecond + 600) =
        decodeIdTokenClaims(idToken("""{"iss":"$iss","sub":"1098","aud":"$aud","exp":$exp,"email":"a@b.com","email_verified":true,"name":"Andre","picture":"https://x/p.png"}"""))

    @Test
    fun `valid ID token becomes an identity`() {
        val identity = (google.toIdentity(claims()) as Outcome.Success).value
        assertEquals("google", identity.provider)
        assertEquals("1098", identity.subject)
        assertEquals("a@b.com", identity.email)
        assertTrue(identity.emailVerified)
        assertEquals("Andre", identity.displayName)
    }

    @Test
    fun `wrong audience, issuer or expired tokens are rejected`() {
        assertIs<Outcome.Failure>(google.toIdentity(claims(aud = "someone-else")))
        assertIs<Outcome.Failure>(google.toIdentity(claims(iss = "https://evil.test")))
        assertIs<Outcome.Failure>(google.toIdentity(claims(exp = now.epochSecond - 1)))
        assertIs<Outcome.Failure>(google.toIdentity(null))
    }

    @Test
    fun `malformed tokens decode to null`() {
        assertNull(decodeIdTokenClaims("not-a-jwt"))
    }

    @Test
    fun `authorization URL asks for openid email profile with PKCE`() {
        val url = URI(google.authorizationUrl("st", "ch", "https://api.test/auth/google/callback"))
        val q = url.rawQuery
        assertEquals("accounts.google.com", url.host)
        assertTrue("client_id=client-123" in q)
        assertTrue("code_challenge=ch" in q && "code_challenge_method=S256" in q)
        assertTrue("state=st" in q)
        assertTrue("scope=openid+email+profile" in q || "scope=openid%20email%20profile" in q)
    }
}
