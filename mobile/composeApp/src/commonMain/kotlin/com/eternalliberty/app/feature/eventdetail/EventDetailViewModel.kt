package com.eternalliberty.app.feature.eventdetail

import androidx.lifecycle.viewModelScope
import com.eternalliberty.app.presentation.StateViewModel
import com.eternalliberty.app.presentation.formatDateRange
import com.eternalliberty.app.presentation.formatDayTime
import com.eternalliberty.app.presentation.formatFee
import com.eternalliberty.app.presentation.toMessage
import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Tournament
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.shared.domain.usecase.GetEventDetailUseCase
import com.eternalliberty.shared.domain.usecase.ObserveTournamentLiveUseCase
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.merge
import kotlinx.coroutines.launch

sealed interface EventDetailUiState {
    data object Loading : EventDetailUiState
    data class Content(
        val title: String,
        val dates: String,
        val location: String,
        val registrationUrl: String?,
        val tournaments: List<TournamentItem>,
    ) : EventDetailUiState
    data class Error(val message: String) : EventDetailUiState
}

data class TournamentItem(
    val id: String,
    val name: String,
    val schedule: String,
    val fee: String?,
    /** Latest live status from the server, e.g. "Round 3 pairings are up". Null before anything happens. */
    val liveStatus: String? = null,
)

sealed interface EventDetailEffect {
    data object NavigateBack : EventDetailEffect
    data class OpenUrl(val url: String) : EventDetailEffect
}

class EventDetailViewModel(
    private val slug: String,
    private val getEventDetail: GetEventDetailUseCase,
    private val observeTournamentLive: ObserveTournamentLiveUseCase,
    private val tournamentUrl: (tournamentId: String) -> String = { "https://topdeck.gg/event/$it" },
) : StateViewModel<EventDetailUiState, EventDetailEffect>(EventDetailUiState.Loading) {

    private var liveJob: Job? = null

    init {
        fetch()
    }

    // --- User actions -------------------------------------------------------

    fun onBackPress() = sendEffect(EventDetailEffect.NavigateBack)

    fun onRetryPress() {
        setState { EventDetailUiState.Loading }
        fetch()
    }

    fun onBadgesPress() {
        val url = (currentState as? EventDetailUiState.Content)?.registrationUrl ?: return
        sendEffect(EventDetailEffect.OpenUrl(url))
    }

    fun onTournamentRegisterPress(tournamentId: String) = sendEffect(EventDetailEffect.OpenUrl(tournamentUrl(tournamentId)))

    // --- System actions -----------------------------------------------------

    /** Called for every update pushed by the server over SSE. Public so it reads (and tests) like any other action. */
    fun onLiveUpdateReceived(update: LiveUpdate) = setState {
        if (this !is EventDetailUiState.Content) return@setState this
        copy(tournaments = tournaments.map { t ->
            if (t.id == update.tournamentId) t.copy(liveStatus = update.toStatusText() ?: t.liveStatus) else t
        })
    }

    // --- Private ------------------------------------------------------------

    private fun fetch() {
        liveJob?.cancel()
        viewModelScope.launch {
            when (val result = getEventDetail(slug)) {
                is Outcome.Success -> {
                    setState { result.value.toContent() }
                    observeLive(result.value.tournaments.map { it.id })
                }
                is Outcome.Failure -> setState { EventDetailUiState.Error(result.error.toMessage()) }
            }
        }
    }

    private fun observeLive(tournamentIds: List<String>) {
        if (tournamentIds.isEmpty()) return
        liveJob = viewModelScope.launch {
            merge(*tournamentIds.map { observeTournamentLive(it) }.toTypedArray())
                .collect(::onLiveUpdateReceived)
        }
    }

    private fun Event.toContent() = EventDetailUiState.Content(
        title = name,
        dates = formatDateRange(startDate, endDate),
        location = "$venue, $city",
        registrationUrl = registrationUrl,
        tournaments = tournaments.map { it.toItem() },
    )

    private fun Tournament.toItem() = TournamentItem(
        id = id,
        name = name,
        schedule = formatDayTime(startsAt),
        fee = formatFee(entryFeeCents),
        liveStatus = registeredCount?.let { count -> playerCap?.let { "$count / $it registered" } ?: "$count registered" },
    )

    private fun LiveUpdate.toStatusText(): String? = when (this) {
        is LiveUpdate.CheckInStarted -> "Check-in is open"
        is LiveUpdate.RoundPublished -> "Round $round pairings are up"
        is LiveUpdate.RoundStarted -> "Round $round in progress"
        is LiveUpdate.RoundEnded -> "Round $round finished"
        is LiveUpdate.ResultReported -> null // too granular for this screen
        is LiveUpdate.RegistrationChanged -> registeredCount?.let { "$it registered" }
        is LiveUpdate.Finished -> "Final standings posted"
        is LiveUpdate.NotePosted -> "${note.tag}: ${note.text}"
    }
}
