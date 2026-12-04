package com.eternalliberty.backend.application.usecase

import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.backend.application.port.IncomingPlatformEvent
import com.eternalliberty.backend.application.port.LiveBroadcaster
import com.eternalliberty.backend.application.port.PlatformEventStore
import com.eternalliberty.backend.application.port.PushNotifier

/**
 * What happens when a tournament platform tells us something changed:
 * store it once, broadcast it to open websites/apps, and push a notification when players need to act.
 */
class HandlePlatformEventUseCase(
    private val store: PlatformEventStore,
    private val broadcaster: LiveBroadcaster,
    private val push: PushNotifier,
) {
    sealed interface Result {
        data object Processed : Result
        data object Duplicate : Result
        data object Ignored : Result
    }

    suspend operator fun invoke(event: IncomingPlatformEvent): Result {
        if (!store.saveIfNew(event)) return Result.Duplicate
        val update = event.update ?: return Result.Ignored.also { store.markProcessed(event.id) }

        broadcaster.publish(update)
        notificationFor(update)?.let { body ->
            push.notifyTournament(update.tournamentId, title = event.tournamentName ?: "Eternal Liberty", body = body)
        }
        store.markProcessed(event.id)
        return Result.Processed
    }

    /** Business rule: only notify for moments a player must act on or will want to know immediately. */
    internal fun notificationFor(update: LiveUpdate): String? = when (update) {
        is LiveUpdate.CheckInStarted -> "Check-in is open."
        is LiveUpdate.RoundPublished -> "Round ${update.round} pairings are up. Find your table in the app."
        is LiveUpdate.RoundEnded -> "Round ${update.round} is over. Standings updated."
        is LiveUpdate.Finished -> "Final standings and top 8 decklists are posted."
        is LiveUpdate.RoundStarted,
        is LiveUpdate.ResultReported,
        is LiveUpdate.RegistrationChanged,
        is LiveUpdate.NotePosted -> null
    }
}
