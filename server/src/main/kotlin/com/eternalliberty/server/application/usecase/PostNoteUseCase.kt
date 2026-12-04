package com.eternalliberty.server.application.usecase

import com.eternalliberty.core.domain.model.LiveUpdate
import com.eternalliberty.core.domain.model.Note
import com.eternalliberty.core.domain.repository.NoteRepository
import com.eternalliberty.core.domain.result.Outcome
import com.eternalliberty.server.application.port.LiveBroadcaster
import com.eternalliberty.server.application.port.PushNotifier

/** Staff posts an ELT note: save it, show it live on every open page, optionally push it. */
class PostNoteUseCase(
    private val notes: NoteRepository,
    private val broadcaster: LiveBroadcaster,
    private val push: PushNotifier,
) {
    suspend operator fun invoke(tournamentId: String, tag: String, text: String, sendPush: Boolean): Outcome<Note> {
        val result = notes.postNote(tournamentId, tag.trim(), text.trim())
        if (result is Outcome.Success) {
            broadcaster.publish(LiveUpdate.NotePosted(tournamentId, result.value))
            if (sendPush) push.notifyTournament(tournamentId, title = tag, body = text)
        }
        return result
    }
}
