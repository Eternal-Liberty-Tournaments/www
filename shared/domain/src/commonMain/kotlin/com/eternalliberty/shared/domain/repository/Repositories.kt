package com.eternalliberty.shared.domain.repository

import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Note
import com.eternalliberty.shared.domain.model.Standing
import com.eternalliberty.shared.domain.result.Outcome
import kotlinx.coroutines.flow.Flow

/*
 * Ports. The domain defines WHAT it needs; outer layers decide HOW:
 *  - apps implement them over HTTP/SSE (shared:data)
 *  - the backend implements them over Postgres and its live hub (backend/adapter)
 */

interface EventRepository {
    suspend fun getEvents(): Outcome<List<Event>>
    suspend fun getEvent(slug: String): Outcome<Event>
}

interface TournamentRepository {
    suspend fun getStandings(tournamentId: String): Outcome<List<Standing>>

    /** Hot stream of live updates for one tournament. Completes only when the collector is cancelled. */
    fun observeLiveUpdates(tournamentId: String): Flow<LiveUpdate>
}

interface NoteRepository {
    suspend fun getNotes(tournamentId: String): Outcome<List<Note>>
    suspend fun postNote(tournamentId: String, tag: String, text: String): Outcome<Note>
}
