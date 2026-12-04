package com.eternalliberty.app.presentation

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update

/**
 * Base for every screen ViewModel. Conventions (see docs/architecture.md):
 *
 * 1. [state] is the SINGLE source of truth for the screen: one sealed `UiState`, rendered as-is.
 * 2. Every public method is an action, named after what happened:
 *      user actions   -> onXPress / onXChange / onBackPress / onRetryPress / onRefreshPull
 *      system actions -> onXReceived / onScreenOpen / onTimerTick
 *    No public getters/setters, no "loadData()" style commands.
 * 3. One-off things that must not be replayed on rotation (navigation, opening a link, a snackbar)
 *    go through [effects], never through state.
 */
abstract class StateViewModel<State : Any, Effect : Any>(initialState: State) : ViewModel() {

    private val _state = MutableStateFlow(initialState)
    val state: StateFlow<State> = _state.asStateFlow()

    private val _effects = Channel<Effect>(Channel.BUFFERED)
    val effects: Flow<Effect> = _effects.receiveAsFlow()

    protected val currentState: State get() = _state.value

    protected fun setState(reducer: State.() -> State) = _state.update(reducer)

    protected fun sendEffect(effect: Effect) {
        _effects.trySend(effect)
    }
}
