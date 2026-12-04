package com.eternalliberty.backend.application.usecase

import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Note
import com.eternalliberty.shared.domain.repository.NoteRepository
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.backend.application.port.LiveBroadcaster
import com.eternalliberty.backend.application.port.PushNotifier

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
