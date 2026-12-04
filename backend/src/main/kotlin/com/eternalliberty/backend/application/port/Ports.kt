package com.eternalliberty.backend.application.port

import com.eternalliberty.shared.domain.model.LiveUpdate
import kotlinx.coroutines.flow.Flow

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
