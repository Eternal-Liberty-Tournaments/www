package com.eternalliberty.core.domain.repository

import com.eternalliberty.core.domain.model.Event
import com.eternalliberty.core.domain.model.LiveUpdate
import com.eternalliberty.core.domain.model.Note
import com.eternalliberty.core.domain.model.Standing
import com.eternalliberty.core.domain.result.Outcome
import kotlinx.coroutines.flow.Flow

/*
 * Ports. The domain defines WHAT it needs; outer layers decide HOW:
 *  - apps implement them over HTTP/SSE (core:data)
 *  - the server implements them over Postgres and its live hub (server/adapters)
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
