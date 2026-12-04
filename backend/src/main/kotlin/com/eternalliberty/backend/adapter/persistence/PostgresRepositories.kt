package com.eternalliberty.backend.adapter.persistence

import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.model.Note
import com.eternalliberty.shared.domain.model.Tournament
import com.eternalliberty.shared.domain.model.TournamentStatus
import com.eternalliberty.shared.domain.repository.EventRepository
import com.eternalliberty.shared.domain.repository.NoteRepository
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.backend.application.port.IncomingPlatformEvent
import com.eternalliberty.backend.application.port.PlatformEventStore
import kotlinx.coroutines.CancellationException
import kotlinx.datetime.LocalDate
import kotlinx.datetime.toKotlinLocalDateTime
import org.slf4j.LoggerFactory
import java.sql.ResultSet
import java.util.UUID

private val log = LoggerFactory.getLogger("Persistence")

/** Database failures become domain errors; the caller never sees SQLException. */
private suspend fun <T> dbCall(block: suspend () -> T): Outcome<T> = try {
    Outcome.Success(block())
} catch (e: CancellationException) {
    throw e
} catch (e: Exception) {
    log.error("Database error", e)
    Outcome.Failure(DomainError.Unknown(e.message))
}

class PostgresEventRepository(private val db: PostgresDatabase) : EventRepository {

    override suspend fun getEvents(): Outcome<List<Event>> = dbCall { query(slug = null) }

    override suspend fun getEvent(slug: String): Outcome<Event> = when (val result = dbCall { query(slug) }) {
        is Outcome.Success -> result.value.firstOrNull()?.let { Outcome.Success(it) } ?: Outcome.Failure(DomainError.NotFound)
        is Outcome.Failure -> result
    }

    private suspend fun query(slug: String?): List<Event> = db.withConnection { c ->
        c.prepareStatement(
            """
            select e.slug, e.name, e.venue, e.city, e.start_date, e.end_date, e.registration_url,
                   t.id, t.name, t.format, t.starts_at_local, t.entry_fee_cents, t.player_cap, t.is_main_event
            from events e left join tournaments t on t.event_slug = e.slug
            where (?::text is null or e.slug = ?)
            order by e.start_date, t.starts_at_local
            """.trimIndent()
        ).use { st ->
            st.setString(1, slug)
            st.setString(2, slug)
            st.executeQuery().use { rs -> rs.toEvents() }
        }
    }

    private fun ResultSet.toEvents(): List<Event> {
        val byEvent = linkedMapOf<String, Pair<Event, MutableList<Tournament>>>()
        while (next()) {
            val (_, tournaments) = byEvent.getOrPut(getString("slug")) {
                Event(
                    slug = getString("slug"), name = getString(2), venue = getString("venue"), city = getString("city"),
                    startDate = LocalDate.parse(getString("start_date")), endDate = LocalDate.parse(getString("end_date")),
                    registrationUrl = getString("registration_url"), tournaments = emptyList(),
                ) to mutableListOf()
            }
            getString("id")?.let { id ->
                tournaments += Tournament(
                    id = id, name = getString(9), format = getString("format"),
                    startsAt = getTimestamp("starts_at_local").toLocalDateTime().toKotlinLocalDateTime(),
                    entryFeeCents = getObject("entry_fee_cents") as Int?, playerCap = getObject("player_cap") as Int?,
                    registeredCount = null, // live count comes from the platform, not our table
                    status = TournamentStatus.NotStarted, isMainEvent = getBoolean("is_main_event"),
                )
            }
        }
        return byEvent.values.map { (event, tournaments) -> event.copy(tournaments = tournaments) }
    }
}

class PostgresNoteRepository(private val db: PostgresDatabase) : NoteRepository {

    override suspend fun getNotes(tournamentId: String): Outcome<List<Note>> = dbCall {
        db.withConnection { c ->
            c.prepareStatement(
                "select id, tournament_id, tag, body, created_at from notes where tournament_id = ? order by created_at desc limit 50"
            ).use { st ->
                st.setString(1, tournamentId)
                st.executeQuery().use { rs -> buildList { while (rs.next()) add(rs.toNote()) } }
            }
        }
    }

    override suspend fun postNote(tournamentId: String, tag: String, text: String): Outcome<Note> = dbCall {
        db.withConnection { c ->
            c.prepareStatement(
                "insert into notes (id, tournament_id, tag, body) values (?::uuid, ?, ?, ?) returning id, tournament_id, tag, body, created_at"
            ).use { st ->
                st.setString(1, UUID.randomUUID().toString())
                st.setString(2, tournamentId)
                st.setString(3, tag)
                st.setString(4, text)
                st.executeQuery().use { rs -> rs.next(); rs.toNote() }
            }
        }
    }

    private fun ResultSet.toNote() = Note(
        id = getString("id"), tournamentId = getString("tournament_id"), tag = getString("tag"),
        text = getString("body"), postedAt = getTimestamp("created_at").toInstant().toString(),
    )
}

class PostgresPlatformEventStore(private val db: PostgresDatabase) : PlatformEventStore {

    override suspend fun saveIfNew(event: IncomingPlatformEvent): Boolean = db.withConnection { c ->
        c.prepareStatement(
            """insert into platform_events (id, type, tournament_id, occurred_at_ms, payload)
               values (?, ?, ?, ?, ?::jsonb) on conflict (id) do nothing"""
        ).use { st ->
            st.setString(1, event.id)
            st.setString(2, event.type)
            st.setString(3, event.tournamentId)
            st.setLong(4, event.occurredAtMs)
            st.setString(5, event.rawPayload)
            st.executeUpdate() == 1
        }
    }

    override suspend fun markProcessed(eventId: String) {
        db.withConnection { c ->
            c.prepareStatement("update platform_events set processed_at = now() where id = ?").use {
                it.setString(1, eventId)
                it.executeUpdate()
            }
        }
    }
}
