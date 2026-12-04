package com.eternalliberty.backend.adapter.persistence

import com.eternalliberty.backend.application.port.EventDefinition
import com.eternalliberty.backend.application.port.EventDefinitionStore
import com.eternalliberty.backend.application.port.TournamentSettings
import com.eternalliberty.shared.domain.model.Note
import com.eternalliberty.shared.domain.repository.NoteRepository
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.backend.application.port.IncomingPlatformEvent
import com.eternalliberty.backend.application.port.PlatformEventStore
import kotlinx.coroutines.CancellationException
import kotlinx.datetime.LocalDate
import org.slf4j.LoggerFactory
import java.sql.ResultSet
import java.util.UUID

private val log = LoggerFactory.getLogger("Persistence")

/** Database failures become domain errors; the caller never sees SQLException. */
internal suspend fun <T> dbCall(block: suspend () -> T): Outcome<T> = try {
    Outcome.Success(block())
} catch (e: CancellationException) {
    throw e
} catch (e: Exception) {
    log.error("Database error", e)
    Outcome.Failure(DomainError.Unknown(e.message))
}

/** Staff-defined events (name, venue, date window) and per-tournament display settings. */
class PostgresEventDefinitionStore(private val db: PostgresDatabase) : EventDefinitionStore {

    override suspend fun eventDefinitions(): Outcome<List<EventDefinition>> = dbCall {
        db.withConnection { c ->
            c.prepareStatement(
                "select slug, name, venue, city, start_date, end_date, registration_url from events order by start_date"
            ).use { st ->
                st.executeQuery().use { rs ->
                    buildList {
                        while (rs.next()) add(
                            EventDefinition(
                                slug = rs.getString("slug"), name = rs.getString("name"),
                                venue = rs.getString("venue"), city = rs.getString("city"),
                                startDate = LocalDate.parse(rs.getString("start_date")),
                                endDate = LocalDate.parse(rs.getString("end_date")),
                                registrationUrl = rs.getString("registration_url"),
                            )
                        )
                    }
                }
            }
        }
    }

    override suspend fun tournamentSettings(): Outcome<List<TournamentSettings>> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("select tournament_id, is_main_event, hidden from tournament_settings").use { st ->
                st.executeQuery().use { rs ->
                    buildList {
                        while (rs.next()) add(
                            TournamentSettings(rs.getString("tournament_id"), rs.getBoolean("is_main_event"), rs.getBoolean("hidden"))
                        )
                    }
                }
            }
        }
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
