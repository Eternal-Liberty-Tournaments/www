package com.eternalliberty.shared.contract

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/** JSON settings used on both ends of the API. `type` is the discriminator for sealed classes. */
val ContractJson = Json {
    ignoreUnknownKeys = true   // clients tolerate new fields added by a newer server
    explicitNulls = false
    encodeDefaults = true
    classDiscriminator = "type"
}

@Serializable
data class EventDto(
    val slug: String,
    val name: String,
    val venue: String,
    val city: String,
    val startDate: String,          // ISO date: 2027-02-05
    val endDate: String,
    val registrationUrl: String? = null,
    val tournaments: List<TournamentDto> = emptyList(),
)

@Serializable
data class TournamentDto(
    val id: String,
    val name: String,
    val format: String,
    val startsAt: String,           // ISO local date-time at the venue: 2027-02-06T10:30
    val entryFeeCents: Int? = null,
    val playerCap: Int? = null,
    val registeredCount: Int? = null,
    val status: String = "NotStarted",
    val isMainEvent: Boolean = true,
    val imageUrl: String? = null,
)

@Serializable
data class StandingDto(val rank: Int, val playerName: String, val points: Int? = null, val record: String? = null)

@Serializable
data class NoteDto(val id: String, val tournamentId: String? = null, val tag: String, val text: String, val postedAt: String)

@Serializable
data class NewNoteRequest(val tag: String, val text: String, val sendPush: Boolean = true)

/** Streamed over SSE at GET /live/{tournamentId}, one JSON object per `update` event. */
@Serializable
sealed interface LiveUpdateDto {
    val tournamentId: String

    @Serializable @SerialName("checkin.started")
    data class CheckInStarted(override val tournamentId: String) : LiveUpdateDto

    @Serializable @SerialName("round.published")
    data class RoundPublished(override val tournamentId: String, val round: Int) : LiveUpdateDto

    @Serializable @SerialName("round.started")
    data class RoundStarted(override val tournamentId: String, val round: Int, val clockSecondsLeft: Int? = null) : LiveUpdateDto

    @Serializable @SerialName("round.ended")
    data class RoundEnded(override val tournamentId: String, val round: Int) : LiveUpdateDto

    @Serializable @SerialName("result.reported")
    data class ResultReported(override val tournamentId: String, val round: Int? = null, val table: Int? = null) : LiveUpdateDto

    @Serializable @SerialName("registration.changed")
    data class RegistrationChanged(override val tournamentId: String, val registeredCount: Int? = null) : LiveUpdateDto

    @Serializable @SerialName("tournament.finished")
    data class Finished(override val tournamentId: String) : LiveUpdateDto

    @Serializable @SerialName("note.posted")
    data class NotePosted(override val tournamentId: String, val note: NoteDto) : LiveUpdateDto
}

// --- Accounts -----------------------------------------------------------------------------------

@Serializable
data class ProfileDto(
    val userId: String,
    val displayName: String,
    val email: String? = null,
    val avatarUrl: String? = null,
    val roles: List<String> = emptyList(),      // "admin"
    val linkedProviders: List<String> = emptyList(),
)

/** After a provider sign-in, the site or app trades the one-time login code for a session. */
@Serializable
data class LoginCodeRequest(val code: String)

@Serializable
data class SessionDto(val token: String, val profile: ProfileDto)

@Serializable
data class UpdateProfileRequest(val displayName: String)
