package com.eternalliberty.backend.adapter.topdeck

import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.plugins.defaultRequest
import io.ktor.client.request.header
import io.ktor.http.HttpHeaders
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.json.Json

/** One shared client for the TopDeck v2 REST API. The key (when configured) is sent in the Authorization header. */
fun createTopDeckHttpClient(apiKey: String?): HttpClient = HttpClient(CIO) {
    expectSuccess = true
    install(ContentNegotiation) { json(Json { ignoreUnknownKeys = true; explicitNulls = false }) }
    install(HttpTimeout) { requestTimeoutMillis = 10_000 }
    defaultRequest {
        url("https://topdeck.gg/api/")
        if (apiKey != null) header(HttpHeaders.Authorization, apiKey)
    }
}
