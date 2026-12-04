package com.eternalliberty.shared.data.repository

import com.eternalliberty.shared.data.remote.ApiConfig
import com.eternalliberty.shared.data.remote.createApiHttpClient
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.client.engine.mock.respondError
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class RemoteEventRepositoryTest {

    private val json = headersOf(HttpHeaders.ContentType, "application/json")

    @Test
    fun mapsDtosToDomain() = runTest {
        val engine = MockEngine {
            respond(
                """[{"slug":"philadelphia-2027","name":"Eternal Liberty Philadelphia","venue":"Hamilton's Hand",
                   "city":"Philadelphia, PA","startDate":"2027-02-05","endDate":"2027-02-07",
                   "tournaments":[{"id":"vintage-main-sunday","name":"The Independence Vintage Classic",
                   "format":"Vintage","startsAt":"2027-02-07T10:30","entryFeeCents":25000}]}]""",
                headers = json,
            )
        }
        val repo = RemoteEventRepository(createApiHttpClient(engine, ApiConfig("https://test")))

        val result = repo.getEvents()

        assertIs<Outcome.Success<*>>(result)
        val event = (result as Outcome.Success).value.single()
        assertEquals("philadelphia-2027", event.slug)
        assertEquals(25000, event.tournaments.single().entryFeeCents)
    }

    @Test
    fun mapsNotFound() = runTest {
        val engine = MockEngine { respondError(HttpStatusCode.NotFound) }
        val repo = RemoteEventRepository(createApiHttpClient(engine, ApiConfig("https://test")))

        assertEquals(Outcome.Failure(DomainError.NotFound), repo.getEvent("nope"))
    }
}
