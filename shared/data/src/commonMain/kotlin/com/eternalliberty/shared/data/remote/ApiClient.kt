package com.eternalliberty.shared.data.remote

import com.eternalliberty.shared.contract.ContractJson
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import io.ktor.client.HttpClient
import io.ktor.client.engine.HttpClientEngine
import io.ktor.client.plugins.ClientRequestException
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.plugins.defaultRequest
import io.ktor.client.plugins.sse.SSE
import io.ktor.http.HttpStatusCode
import io.ktor.serialization.kotlinx.json.json
import kotlinx.coroutines.CancellationException
import kotlinx.io.IOException

/** Where our backend lives. Injected so tests and local dev can point elsewhere. */
data class ApiConfig(val baseUrl: String = "https://api.eternal-liberty.com")

fun createApiHttpClient(engine: HttpClientEngine, config: ApiConfig): HttpClient = HttpClient(engine) {
    expectSuccess = true // non-2xx -> exception -> mapped to DomainError below
    install(ContentNegotiation) { json(ContractJson) }
    install(SSE)
    install(HttpTimeout) { requestTimeoutMillis = 15_000 }
    defaultRequest { url(config.baseUrl.trimEnd('/') + "/") }
}

/** Runs a network call and maps every failure into the domain's error vocabulary. Never throws (except cancellation). */
internal suspend fun <T> apiCall(block: suspend () -> T): Outcome<T> = try {
    Outcome.Success(block())
} catch (e: CancellationException) {
    throw e
} catch (e: ClientRequestException) {
    Outcome.Failure(
        when (e.response.status) {
            HttpStatusCode.NotFound -> DomainError.NotFound
            HttpStatusCode.Unauthorized, HttpStatusCode.Forbidden -> DomainError.Unauthorized
            else -> DomainError.Unknown(e.message)
        }
    )
} catch (e: IOException) {
    Outcome.Failure(DomainError.Network)
} catch (e: Exception) {
    Outcome.Failure(DomainError.Unknown(e.message))
}
