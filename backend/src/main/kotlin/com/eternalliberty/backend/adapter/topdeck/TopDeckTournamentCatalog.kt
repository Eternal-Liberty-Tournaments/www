package com.eternalliberty.backend.adapter.topdeck

import com.eternalliberty.backend.application.port.CatalogTournament
import com.eternalliberty.backend.application.port.TournamentCatalog
import com.eternalliberty.shared.domain.model.Tournament
import com.eternalliberty.shared.domain.model.TournamentStatus
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.plugins.ClientRequestException
import io.ktor.client.request.get
import io.ktor.client.request.parameter
import io.ktor.http.HttpStatusCode
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.datetime.toKotlinLocalDateTime
import kotlinx.serialization.Serializable
import org.slf4j.LoggerFactory
import java.time.Instant
import java.time.ZoneId
import kotlin.math.roundToInt

/** Shape of GET /v2/me/tournaments items (TopDeck API v2). Only the fields we use. */
@Serializable
internal data class TopDeckMyTournament(
    val tid: String,
    val name: String,
    val game: String? = null,
    val format: String? = null,
    val startDate: Long,                 // unix seconds
    val endDate: Long? = null,
    val status: String? = null,          // "Complete" | "Ongoing" | "Not Started"
    val location: Location? = null,
    val headerImage: String? = null,
    val registeredCount: Int? = null,
    val capacity: Int? = null,
    val price: Double? = null,           // major units, incl. service fee when the buyer pays it
    val currency: String? = null,
) {
    @Serializable
    data class Location(val name: String? = null, val city: String? = null, val state: String? = null, val country: String? = null)
}

/**
 * The organizer's tournaments from TopDeck. The API key belongs to the ELT owner account,
 * so this returns only Eternal Liberty's tournaments. Cached to stay well under TopDeck's per-key rate limits.
 */
class TopDeckTournamentCatalog(
    private val http: HttpClient,
    private val venueZone: ZoneId,
    private val cacheTtlMs: Long = 60_000,
    private val now: () -> Long = System::currentTimeMillis,
) : TournamentCatalog {

    private val log = LoggerFactory.getLogger(TopDeckTournamentCatalog::class.java)
    private val mutex = Mutex()
    private var cached: Pair<Long, List<CatalogTournament>>? = null

    override suspend fun ownedTournaments(): Outcome<List<CatalogTournament>> = mutex.withLock {
        cached?.takeIf { now() - it.first < cacheTtlMs }?.let { return Outcome.Success(it.second) }
        try {
            val items = http.get("v2/me/tournaments") { parameter("filter", "all") }.body<List<TopDeckMyTournament>>()
            val mapped = items.map { it.toCatalogTournament() }
            cached = now() to mapped
            Outcome.Success(mapped)
        } catch (e: CancellationException) {
            throw e
        } catch (e: ClientRequestException) {
            log.error("TopDeck rejected /v2/me/tournaments: ${e.response.status}")
            // Serve stale data rather than an empty site if TopDeck hiccups.
            cached?.let { Outcome.Success(it.second) } ?: Outcome.Failure(
                if (e.response.status == HttpStatusCode.Unauthorized) DomainError.Unauthorized else DomainError.Network
            )
        } catch (e: Exception) {
            log.error("Failed to fetch TopDeck tournaments", e)
            cached?.let { Outcome.Success(it.second) } ?: Outcome.Failure(DomainError.Network)
        }
    }

    private fun TopDeckMyTournament.toCatalogTournament() = CatalogTournament(
        tournament = Tournament(
            id = tid,
            name = name,
            format = format ?: game ?: "Magic",
            startsAt = Instant.ofEpochSecond(startDate).atZone(venueZone).toLocalDateTime().toKotlinLocalDateTime(),
            entryFeeCents = price?.let { (it * 100).roundToInt() },
            playerCap = capacity,
            registeredCount = registeredCount,
            status = when (status) {
                "Ongoing" -> TournamentStatus.InProgress
                "Complete" -> TournamentStatus.Finished
                else -> TournamentStatus.NotStarted
            },
            isMainEvent = true,
            imageUrl = headerImage,
        ),
        venueName = location?.name,
        city = listOfNotNull(location?.city, location?.state).joinToString(", ").ifBlank { null },
    )
}
