package com.eternalliberty.shared.domain.model

import kotlinx.datetime.LocalDate
import kotlinx.datetime.LocalDateTime

/** A convention-style ELT event (a weekend with several tournaments), e.g. Eternal Liberty Philadelphia. */
data class Event(
    val slug: String,
    val name: String,
    val venue: String,
    val city: String,
    val startDate: LocalDate,
    val endDate: LocalDate,
    val registrationUrl: String?,
    val tournaments: List<Tournament>,
) {
    fun isUpcomingOn(today: LocalDate): Boolean = endDate >= today
}

/** One tournament inside an event. [id] is the tournament platform's ID (TopDeck TID today). */
data class Tournament(
    val id: String,
    val name: String,
    val format: String,
    /** Venue-local start time: what players see on the schedule. */
    val startsAt: LocalDateTime,
    /** Cheapest entry in cents, including the platform's service fee when the player pays it. */
    val entryFeeCents: Int?,
    val playerCap: Int?,
    val registeredCount: Int?,
    val status: TournamentStatus,
    val isMainEvent: Boolean,
    val imageUrl: String? = null,
)

enum class TournamentStatus { NotStarted, CheckIn, InProgress, Finished }

data class Standing(val rank: Int, val playerName: String, val points: Int?, val record: String?)

/** Organizer note, shown on tournament pages and optionally pushed to players. */
data class Note(
    val id: String,
    val tournamentId: String?,
    val tag: String,
    val text: String,
    val postedAt: String,
)

/** Something that just happened in a live tournament. */
sealed interface LiveUpdate {
    val tournamentId: String

    data class CheckInStarted(override val tournamentId: String) : LiveUpdate
    data class RoundPublished(override val tournamentId: String, val round: Int) : LiveUpdate
    data class RoundStarted(override val tournamentId: String, val round: Int, val clockSecondsLeft: Int?) : LiveUpdate
    data class RoundEnded(override val tournamentId: String, val round: Int) : LiveUpdate
    data class ResultReported(override val tournamentId: String, val round: Int?, val table: Int?) : LiveUpdate
    data class RegistrationChanged(override val tournamentId: String, val registeredCount: Int?) : LiveUpdate
    data class Finished(override val tournamentId: String) : LiveUpdate
    data class NotePosted(override val tournamentId: String, val note: Note) : LiveUpdate
}
