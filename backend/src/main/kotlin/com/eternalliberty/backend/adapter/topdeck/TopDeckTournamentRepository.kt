package com.eternalliberty.backend.adapter.topdeck

import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Standing
import com.eternalliberty.shared.domain.repository.TournamentRepository
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.backend.application.port.LiveBroadcaster
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.plugins.defaultRequest
import io.ktor.client.request.get
import io.ktor.client.request.header
import io.ktor.http.HttpHeaders
import io.ktor.serialization.kotlinx.json.json
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.util.concurrent.ConcurrentHashMap

/**
 * Server-side TournamentRepository: standings come from the TopDeck REST API (cached to respect
 * its per-key rate limits), live updates come from our own broadcaster (fed by webhooks).
 */
class TopDeckTournamentRepository(
    apiKey: String,
    private val broadcaster: LiveBroadcaster,
    private val cacheTtlMs: Long = 30_000,
    private val now: () -> Long = System::currentTimeMillis,
) : TournamentRepository {

    private val http = HttpClient(CIO) {
        expectSuccess = true
        install(ContentNegotiation) { json(Json { ignoreUnknownKeys = true }) }
        defaultRequest {
            url("https://topdeck.gg/api/")
            header(HttpHeaders.Authorization, apiKey)
        }
    }

    private data class Cached(val at: Long, val standings: List<Standing>)
    private val standingsCache = ConcurrentHashMap<String, Cached>()

    override suspend fun getStandings(tournamentId: String): Outcome<List<Standing>> {
        standingsCache[tournamentId]?.takeIf { now() - it.at < cacheTtlMs }?.let { return Outcome.Success(it.standings) }
        return try {
            val standings = http.get("v2/tournaments/$tournamentId/standings").body<JsonElement>().toStandings()
            standingsCache[tournamentId] = Cached(now(), standings)
            Outcome.Success(standings)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Outcome.Failure(DomainError.Unknown(e.message))
        }
    }

    override fun observeLiveUpdates(tournamentId: String): Flow<LiveUpdate> = broadcaster.subscribe(tournamentId)

    // TODO: replace with typed DTOs once the real response shape is confirmed (https://topdeck.gg/openapi.json).
    private fun JsonElement.toStandings(): List<Standing> {
        val rows: JsonArray = (this as? JsonArray) ?: (this as? JsonObject)?.get("standings")?.jsonArray ?: return emptyList()
        return rows.mapIndexed { index, row ->
            val obj = row.jsonObject
            Standing(
                rank = obj["standing"]?.jsonPrimitive?.intOrNull ?: (index + 1),
                playerName = obj["name"]?.jsonPrimitive?.contentOrNull ?: "Unknown",
                points = obj["points"]?.jsonPrimitive?.intOrNull,
                record = obj["record"]?.jsonPrimitive?.contentOrNull,
            )
        }
    }
}
