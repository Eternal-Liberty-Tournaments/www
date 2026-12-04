package com.eternalliberty.app.feature.hello

import com.eternalliberty.app.presentation.StateViewModel

sealed interface HelloUiState {
    data class Content(val greeting: String, val tapCount: Int) : HelloUiState
}

sealed interface HelloEffect {
    data object NavigateToEvents : HelloEffect
}

/** Works fully offline: proves shared logic + shared UI on both platforms. */
class HelloViewModel(greeting: String) : StateViewModel<HelloUiState, HelloEffect>(
    HelloUiState.Content(greeting = greeting, tapCount = 0),
) {
    fun onTapPress() = setState {
        when (this) {
            is HelloUiState.Content -> copy(tapCount = tapCount + 1)
        }
    }

    fun onShowEventsPress() = sendEffect(HelloEffect.NavigateToEvents)
}
