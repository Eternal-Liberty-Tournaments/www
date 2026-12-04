package com.eternalliberty.backend.application.port

import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Tournament
import com.eternalliberty.shared.domain.result.Outcome
import kotlinx.coroutines.flow.Flow
import kotlinx.datetime.LocalDate

/** A tournament as listed by the platform, with the location data we need to group it into an event. */
data class CatalogTournament(
    val tournament: Tournament,
    val venueName: String?,
    val city: String?,
)

/** The organizer's own tournaments on the tournament platform (TopDeck today: GET /v2/me/tournaments). */
interface TournamentCatalog {
    suspend fun ownedTournaments(): Outcome<List<CatalogTournament>>
}

/** An ELT event as defined by staff: its name, venue and date window. Tournaments inside the window belong to it. */
data class EventDefinition(
    val slug: String,
    val name: String,
    val venue: String,
    val city: String,
    val startDate: LocalDate,
    val endDate: LocalDate,
    val registrationUrl: String?,
)

/** Per-tournament display settings staff can override (everything else comes from the platform). */
data class TournamentSettings(val tournamentId: String, val isMainEvent: Boolean, val hidden: Boolean)

interface EventDefinitionStore {
    suspend fun eventDefinitions(): Outcome<List<EventDefinition>>
    suspend fun tournamentSettings(): Outcome<List<TournamentSettings>>
}

/*
 * Backend-only ports: capabilities the application layer needs, implemented in backend/adapter.
 * (Repository ports shared with the apps live in shared:domain.)
 */

/** An event pushed to us by a tournament platform (TopDeck today), already translated to our language. */
data class IncomingPlatformEvent(
    val id: String,                 // platform's event id, used for deduplication
    val type: String,               // platform's type name, kept for auditing
    val tournamentId: String?,
    val tournamentName: String?,
    val occurredAtMs: Long,
    val update: LiveUpdate?,        // null for events we don't act on (e.g. ping)
    val rawPayload: String,         // stored verbatim for debugging/replay
)

interface PlatformEventStore {
    /** Returns false if this event id was already stored (platforms retry with the same id). */
    suspend fun saveIfNew(event: IncomingPlatformEvent): Boolean
    suspend fun markProcessed(eventId: String)
}

interface LiveBroadcaster {
    suspend fun publish(update: LiveUpdate)
    fun subscribe(tournamentId: String): Flow<LiveUpdate>
}

interface PushNotifier {
    suspend fun notifyTournament(tournamentId: String, title: String, body: String)
    suspend fun notifyEveryone(title: String, body: String)
}
