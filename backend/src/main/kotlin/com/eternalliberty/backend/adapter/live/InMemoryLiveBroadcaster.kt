package com.eternalliberty.backend.adapter.live

import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.backend.application.port.LiveBroadcaster
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.filter

/**
 * In-memory fan-out: fine for one server instance. If you run several, implement LiveBroadcaster
 * over Postgres LISTEN/NOTIFY (or a pub/sub service) — nothing else changes.
 */
class InMemoryLiveBroadcaster : LiveBroadcaster {
    private val updates = MutableSharedFlow<LiveUpdate>(extraBufferCapacity = 256)

    override suspend fun publish(update: LiveUpdate) = updates.emit(update)

    override fun subscribe(tournamentId: String): Flow<LiveUpdate> = updates.filter { it.tournamentId == tournamentId }
}
