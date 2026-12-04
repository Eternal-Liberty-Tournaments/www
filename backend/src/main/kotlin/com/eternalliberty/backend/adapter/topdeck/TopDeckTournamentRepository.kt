package com.eternalliberty.backend.adapter.topdeck

import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Standing
import com.eternalliberty.shared.domain.repository.TournamentRepository
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.backend.application.port.LiveBroadcaster
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.get
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.serialization.Serializable
import java.util.concurrent.ConcurrentHashMap

/**
 * Server-side TournamentRepository: standings come from the TopDeck REST API (cached to respect
 * its per-key rate limits), live updates come from our own broadcaster (fed by webhooks).
 */
class TopDeckTournamentRepository(
    private val http: HttpClient,
    private val broadcaster: LiveBroadcaster,
    private val cacheTtlMs: Long = 30_000,
    private val now: () -> Long = System::currentTimeMillis,
) : TournamentRepository {

    private data class Cached(val at: Long, val standings: List<Standing>)
    private val standingsCache = ConcurrentHashMap<String, Cached>()

    override suspend fun getStandings(tournamentId: String): Outcome<List<Standing>> {
        standingsCache[tournamentId]?.takeIf { now() - it.at < cacheTtlMs }?.let { return Outcome.Success(it.standings) }
        return try {
            val standings = http.get("v2/tournaments/$tournamentId/standings").body<List<TopDeckStanding>>().map { it.toStanding() }
            standingsCache[tournamentId] = Cached(now(), standings)
            Outcome.Success(standings)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Outcome.Failure(DomainError.Unknown(e.message))
        }
    }

    override fun observeLiveUpdates(tournamentId: String): Flow<LiveUpdate> = broadcaster.subscribe(tournamentId)
}

/** GET /v2/tournaments/{TID}/standings item (only the fields we use). */
@Serializable
internal data class TopDeckStanding(
    val standing: Int,
    val name: String,
    val points: Double? = null,
    val winRate: Double? = null,
) {
    fun toStanding() = Standing(
        rank = standing,
        playerName = name,
        points = points?.toInt(),
        record = winRate?.let { "${(it * 100).toInt()}% win rate" },
    )
}
