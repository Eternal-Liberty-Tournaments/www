package com.eternalliberty.app.feature.events

import androidx.lifecycle.viewModelScope
import com.eternalliberty.app.presentation.StateViewModel
import com.eternalliberty.app.presentation.formatDateRange
import com.eternalliberty.app.presentation.toMessage
import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.shared.domain.usecase.GetUpcomingEventsUseCase
import kotlinx.coroutines.launch

sealed interface EventsUiState {
    data object Loading : EventsUiState
    data class Content(val events: List<EventItem>, val isRefreshing: Boolean = false) : EventsUiState
    data object Empty : EventsUiState
    data class Error(val message: String) : EventsUiState
}

/** UI model: exactly what a row needs, already formatted. */
data class EventItem(val slug: String, val title: String, val subtitle: String, val formats: String)

sealed interface EventsEffect {
    data class NavigateToEventDetail(val slug: String) : EventsEffect
    data object NavigateBack : EventsEffect
}

class EventsViewModel(
    private val getUpcomingEvents: GetUpcomingEventsUseCase,
) : StateViewModel<EventsUiState, EventsEffect>(EventsUiState.Loading) {

    init {
        fetch()
    }

    // --- User actions -------------------------------------------------------

    fun onRetryPress() {
        setState { EventsUiState.Loading }
        fetch()
    }

    fun onRefreshPull() {
        setState { if (this is EventsUiState.Content) copy(isRefreshing = true) else EventsUiState.Loading }
        fetch()
    }

    fun onEventPress(slug: String) = sendEffect(EventsEffect.NavigateToEventDetail(slug))

    fun onBackPress() = sendEffect(EventsEffect.NavigateBack)

    // --- Private ------------------------------------------------------------

    private fun fetch() {
        viewModelScope.launch {
            val newState = when (val result = getUpcomingEvents()) {
                is Outcome.Success ->
                    if (result.value.isEmpty()) EventsUiState.Empty
                    else EventsUiState.Content(result.value.map { it.toItem() })
                is Outcome.Failure -> EventsUiState.Error(result.error.toMessage())
            }
            setState { newState }
        }
    }

    private fun Event.toItem() = EventItem(
        slug = slug,
        title = name,
        subtitle = "${formatDateRange(startDate, endDate)} · $venue, $city",
        formats = tournaments.map { it.format }.distinct().joinToString(" · "),
    )
}
