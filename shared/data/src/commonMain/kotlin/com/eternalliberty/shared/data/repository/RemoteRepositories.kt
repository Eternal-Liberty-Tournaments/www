package com.eternalliberty.shared.data.repository

import com.eternalliberty.shared.contract.ContractJson
import com.eternalliberty.shared.contract.EventDto
import com.eternalliberty.shared.contract.LiveUpdateDto
import com.eternalliberty.shared.contract.NewNoteRequest
import com.eternalliberty.shared.contract.NoteDto
import com.eternalliberty.shared.contract.StandingDto
import com.eternalliberty.shared.contract.toDomain
import com.eternalliberty.shared.data.remote.apiCall
import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Note
import com.eternalliberty.shared.domain.model.Standing
import com.eternalliberty.shared.domain.repository.EventRepository
import com.eternalliberty.shared.domain.repository.NoteRepository
import com.eternalliberty.shared.domain.repository.TournamentRepository
import com.eternalliberty.shared.domain.result.Outcome
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.plugins.sse.sse
import io.ktor.client.request.bearerAuth
import io.ktor.client.request.get
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.http.ContentType
import io.ktor.http.contentType
import io.ktor.http.encodeURLPathPart
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.channelFlow
import kotlinx.coroutines.flow.retryWhen

class RemoteEventRepository(private val http: HttpClient) : EventRepository {
    override suspend fun getEvents(): Outcome<List<Event>> = apiCall {
        http.get("events").body<List<EventDto>>().map { it.toDomain() }
    }

    override suspend fun getEvent(slug: String): Outcome<Event> = apiCall {
        http.get("events/${slug.encodeURLPathPart()}").body<EventDto>().toDomain()
    }
}

class RemoteTournamentRepository(private val http: HttpClient) : TournamentRepository {
    override suspend fun getStandings(tournamentId: String): Outcome<List<Standing>> = apiCall {
        http.get("tournaments/${tournamentId.encodeURLPathPart()}/standings").body<List<StandingDto>>().map { it.toDomain() }
    }

    /** SSE stream; reconnects with backoff if the connection drops (e.g. venue Wi-Fi). */
    override fun observeLiveUpdates(tournamentId: String): Flow<LiveUpdate> = channelFlow {
        http.sse("live/${tournamentId.encodeURLPathPart()}") {
            incoming.collect { event ->
                val data = event.data ?: return@collect
                if (event.event != "update") return@collect
                send(ContractJson.decodeFromString(LiveUpdateDto.serializer(), data).toDomain())
            }
        }
    }.retryWhen { _, attempt ->
        delay(minOf(30_000L, 1_000L shl attempt.toInt().coerceAtMost(5)))
        true
    }
}

/** Posting requires a staff token; [staffToken] returns null for regular users. */
class RemoteNoteRepository(
    private val http: HttpClient,
    private val staffToken: () -> String?,
) : NoteRepository {
    override suspend fun getNotes(tournamentId: String): Outcome<List<Note>> = apiCall {
        http.get("tournaments/${tournamentId.encodeURLPathPart()}/notes").body<List<NoteDto>>().map { it.toDomain() }
    }

    override suspend fun postNote(tournamentId: String, tag: String, text: String): Outcome<Note> = apiCall {
        http.post("tournaments/${tournamentId.encodeURLPathPart()}/notes") {
            staffToken()?.let { bearerAuth(it) }
            contentType(ContentType.Application.Json)
            setBody(NewNoteRequest(tag, text))
        }.body<NoteDto>().toDomain()
    }
}
