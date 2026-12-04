package com.eternalliberty.app.feature.hello

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import org.koin.compose.viewmodel.koinViewModel

/** Route = wiring (ViewModel, effects). Screen = pure UI from state. Keeps screens previewable and dumb. */
@Composable
fun HelloRoute(onNavigateToEvents: () -> Unit, viewModel: HelloViewModel = koinViewModel()) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    LaunchedEffect(viewModel) {
        viewModel.effects.collect { effect ->
            when (effect) {
                HelloEffect.NavigateToEvents -> onNavigateToEvents()
            }
        }
    }

    HelloScreen(state, onTapPress = viewModel::onTapPress, onShowEventsPress = viewModel::onShowEventsPress)
}

@Composable
fun HelloScreen(state: HelloUiState, onTapPress: () -> Unit, onShowEventsPress: () -> Unit) {
    when (state) {
        is HelloUiState.Content -> Column(
            Modifier.fillMaxSize().padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text("Eternal Liberty", style = MaterialTheme.typography.displaySmall, color = MaterialTheme.colorScheme.primary)
            Text(state.greeting, style = MaterialTheme.typography.titleMedium, textAlign = TextAlign.Center)
            Button(onClick = onTapPress) { Text("Tap me") }
            AnimatedVisibility(state.tapCount > 0) {
                Text("Tapped ${state.tapCount} ${if (state.tapCount == 1) "time" else "times"}")
            }
            OutlinedButton(onClick = onShowEventsPress) { Text("Show events (needs the backend)") }
        }
    }
}
