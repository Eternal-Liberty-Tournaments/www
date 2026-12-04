package com.eternalliberty.backend.adapter.oidc

import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import java.util.Base64

// Shared OpenID Connect pieces for every sign-in provider adapter (Google, TopDeck, Apple).

private val oidcJson = Json { ignoreUnknownKeys = true; explicitNulls = false }

fun createOidcHttpClient(): HttpClient = HttpClient(CIO) {
    install(ContentNegotiation) { json(oidcJson) }
    install(HttpTimeout) { requestTimeoutMillis = 10_000 }
}

@Serializable
data class OidcTokenResponse(
    @SerialName("id_token") val idToken: String,
    @SerialName("access_token") val accessToken: String? = null,
    @SerialName("refresh_token") val refreshToken: String? = null,
)

@Serializable
data class IdTokenClaims(
    val iss: String,
    val sub: String,
    val aud: String,
    val exp: Long,
    val email: String? = null,
    @SerialName("email_verified") val emailVerified: Boolean? = null,
    val name: String? = null,
    val picture: String? = null,
)

/** Reads the claims of an ID token (the middle part of the JWT). Returns null if it isn't a well-formed token. */
fun decodeIdTokenClaims(idToken: String): IdTokenClaims? = runCatching {
    val payload = idToken.split('.')[1]
    oidcJson.decodeFromString<IdTokenClaims>(String(Base64.getUrlDecoder().decode(payload)))
}.getOrNull()
