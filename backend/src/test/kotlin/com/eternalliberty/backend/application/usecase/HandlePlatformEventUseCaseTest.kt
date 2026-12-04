package com.eternalliberty.backend.application.usecase

import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.backend.application.port.IncomingPlatformEvent
import com.eternalliberty.backend.application.port.LiveBroadcaster
import com.eternalliberty.backend.application.port.PlatformEventStore
import com.eternalliberty.backend.application.port.PushNotifier
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.emptyFlow
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class HandlePlatformEventUseCaseTest {

    private class FakeStore : PlatformEventStore {
        val saved = mutableSetOf<String>()
        val processed = mutableListOf<String>()
        override suspend fun saveIfNew(event: IncomingPlatformEvent) = saved.add(event.id)
        override suspend fun markProcessed(eventId: String) { processed += eventId }
    }

    private class FakeBroadcaster : LiveBroadcaster {
        val published = mutableListOf<LiveUpdate>()
        override suspend fun publish(update: LiveUpdate) { published += update }
        override fun subscribe(tournamentId: String): Flow<LiveUpdate> = emptyFlow()
    }

    private class FakePush : PushNotifier {
        val sent = mutableListOf<Triple<String, String, String>>()
        override suspend fun notifyTournament(tournamentId: String, title: String, body: String) { sent += Triple(tournamentId, title, body) }
        override suspend fun notifyEveryone(title: String, body: String) = Unit
    }

    private val store = FakeStore()
    private val broadcaster = FakeBroadcaster()
    private val push = FakePush()
    private val useCase = HandlePlatformEventUseCase(store, broadcaster, push)

    private fun event(id: String, update: LiveUpdate?) = IncomingPlatformEvent(
        id = id, type = "round.published", tournamentId = "legacy-1", tournamentName = "Legacy Championship",
        occurredAtMs = 0, update = update, rawPayload = "{}",
    )

    @Test
    fun roundPublished_broadcastsAndPushes() = runTest {
        val result = useCase(event("evt_1", LiveUpdate.RoundPublished("legacy-1", 3)))

        assertEquals(HandlePlatformEventUseCase.Result.Processed, result)
        assertEquals(listOf<LiveUpdate>(LiveUpdate.RoundPublished("legacy-1", 3)), broadcaster.published)
        assertEquals("Round 3 pairings are up. Find your table in the app.", push.sent.single().third)
        assertEquals(listOf("evt_1"), store.processed)
    }

    @Test
    fun duplicateDelivery_isIgnored() = runTest {
        useCase(event("evt_1", LiveUpdate.RoundPublished("legacy-1", 3)))

        val second = useCase(event("evt_1", LiveUpdate.RoundPublished("legacy-1", 3)))

        assertEquals(HandlePlatformEventUseCase.Result.Duplicate, second)
        assertEquals(1, broadcaster.published.size)
    }

    @Test
    fun resultReported_broadcastsWithoutPush() = runTest {
        useCase(event("evt_2", LiveUpdate.ResultReported("legacy-1", round = 3, table = 12)))

        assertEquals(1, broadcaster.published.size)
        assertTrue(push.sent.isEmpty())
    }

    @Test
    fun ping_isStoredButIgnored() = runTest {
        assertEquals(HandlePlatformEventUseCase.Result.Ignored, useCase(event("evt_ping", update = null)))
        assertTrue(broadcaster.published.isEmpty())
    }
}
