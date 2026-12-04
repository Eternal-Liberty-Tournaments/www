package com.eternalliberty.shared.contract

import com.eternalliberty.shared.domain.model.AccountRole
import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.model.Profile
import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Note
import com.eternalliberty.shared.domain.model.Standing
import com.eternalliberty.shared.domain.model.Tournament
import com.eternalliberty.shared.domain.model.TournamentStatus
import kotlinx.datetime.LocalDate
import kotlinx.datetime.LocalDateTime

// Domain -> DTO (server side)

fun Event.toDto() = EventDto(slug, name, venue, city, startDate.toString(), endDate.toString(), registrationUrl, tournaments.map { it.toDto() })

fun Tournament.toDto() = TournamentDto(id, name, format, startsAt.toString(), entryFeeCents, playerCap, registeredCount, status.name, isMainEvent, imageUrl)

fun Standing.toDto() = StandingDto(rank, playerName, points, record)

fun Note.toDto() = NoteDto(id, tournamentId, tag, text, postedAt)

fun LiveUpdate.toDto(): LiveUpdateDto = when (this) {
    is LiveUpdate.CheckInStarted -> LiveUpdateDto.CheckInStarted(tournamentId)
    is LiveUpdate.RoundPublished -> LiveUpdateDto.RoundPublished(tournamentId, round)
    is LiveUpdate.RoundStarted -> LiveUpdateDto.RoundStarted(tournamentId, round, clockSecondsLeft)
    is LiveUpdate.RoundEnded -> LiveUpdateDto.RoundEnded(tournamentId, round)
    is LiveUpdate.ResultReported -> LiveUpdateDto.ResultReported(tournamentId, round, table)
    is LiveUpdate.RegistrationChanged -> LiveUpdateDto.RegistrationChanged(tournamentId, registeredCount)
    is LiveUpdate.Finished -> LiveUpdateDto.Finished(tournamentId)
    is LiveUpdate.NotePosted -> LiveUpdateDto.NotePosted(tournamentId, note.toDto())
}

// DTO -> Domain (client side)

fun EventDto.toDomain() = Event(
    slug, name, venue, city, LocalDate.parse(startDate), LocalDate.parse(endDate), registrationUrl, tournaments.map { it.toDomain() },
)

fun TournamentDto.toDomain() = Tournament(
    id = id, name = name, format = format,
    startsAt = LocalDateTime.parse(startsAt),
    entryFeeCents = entryFeeCents, playerCap = playerCap, registeredCount = registeredCount,
    status = TournamentStatus.entries.firstOrNull { it.name == status } ?: TournamentStatus.NotStarted,
    isMainEvent = isMainEvent,
    imageUrl = imageUrl,
)

fun StandingDto.toDomain() = Standing(rank, playerName, points, record)

fun NoteDto.toDomain() = Note(id, tournamentId, tag, text, postedAt)

fun LiveUpdateDto.toDomain(): LiveUpdate = when (this) {
    is LiveUpdateDto.CheckInStarted -> LiveUpdate.CheckInStarted(tournamentId)
    is LiveUpdateDto.RoundPublished -> LiveUpdate.RoundPublished(tournamentId, round)
    is LiveUpdateDto.RoundStarted -> LiveUpdate.RoundStarted(tournamentId, round, clockSecondsLeft)
    is LiveUpdateDto.RoundEnded -> LiveUpdate.RoundEnded(tournamentId, round)
    is LiveUpdateDto.ResultReported -> LiveUpdate.ResultReported(tournamentId, round, table)
    is LiveUpdateDto.RegistrationChanged -> LiveUpdate.RegistrationChanged(tournamentId, registeredCount)
    is LiveUpdateDto.Finished -> LiveUpdate.Finished(tournamentId)
    is LiveUpdateDto.NotePosted -> LiveUpdate.NotePosted(tournamentId, note.toDomain())
}

fun Profile.toDto() = ProfileDto(
    userId = userId,
    displayName = displayName,
    email = email,
    avatarUrl = avatarUrl,
    roles = roles.map { it.name.lowercase() }.sorted(),
    linkedProviders = linkedProviders,
)

fun ProfileDto.toDomain() = Profile(
    userId = userId,
    displayName = displayName,
    email = email,
    avatarUrl = avatarUrl,
    roles = roles.mapNotNull { r -> AccountRole.entries.firstOrNull { it.name.equals(r, ignoreCase = true) } }.toSet(),
    linkedProviders = linkedProviders,
)
