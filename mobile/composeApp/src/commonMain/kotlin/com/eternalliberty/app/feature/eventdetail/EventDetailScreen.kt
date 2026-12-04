package com.eternalliberty.app.feature.eventdetail

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.background
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import org.koin.compose.viewmodel.koinViewModel
import org.koin.core.parameter.parametersOf

@Composable
fun EventDetailRoute(
    slug: String,
    onNavigateBack: () -> Unit,
    viewModel: EventDetailViewModel = koinViewModel(key = slug) { parametersOf(slug) },
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val uriHandler = LocalUriHandler.current

    LaunchedEffect(viewModel) {
        viewModel.effects.collect { effect ->
            when (effect) {
                EventDetailEffect.NavigateBack -> onNavigateBack()
                is EventDetailEffect.OpenUrl -> uriHandler.openUri(effect.url)
            }
        }
    }

    EventDetailScreen(
        state = state,
        onBackPress = viewModel::onBackPress,
        onRetryPress = viewModel::onRetryPress,
        onBadgesPress = viewModel::onBadgesPress,
        onTournamentRegisterPress = viewModel::onTournamentRegisterPress,
    )
}

@Composable
fun EventDetailScreen(
    state: EventDetailUiState,
    onBackPress: () -> Unit,
    onRetryPress: () -> Unit,
    onBadgesPress: () -> Unit,
    onTournamentRegisterPress: (String) -> Unit,
) {
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBackPress) { Text("← Events") }

        Box(Modifier.weight(1f).fillMaxWidth()) {
            when (state) {
                EventDetailUiState.Loading -> CircularProgressIndicator(Modifier.align(Alignment.Center))

                is EventDetailUiState.Error -> Column(
                    Modifier.align(Alignment.Center),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text(state.message)
                    Button(onClick = onRetryPress) { Text("Try again") }
                }

                is EventDetailUiState.Content -> LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    item {
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(state.title, style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.colorScheme.primary)
                            Text("${state.dates} · ${state.location}")
                            if (state.registrationUrl != null) {
                                Button(onClick = onBadgesPress, modifier = Modifier.padding(top = 8.dp)) { Text("Badges & registration") }
                            }
                        }
                    }
                    items(state.tournaments, key = { it.id }) { tournament ->
                        TournamentCard(tournament, onRegisterPress = { onTournamentRegisterPress(tournament.id) })
                    }
                }
            }
        }

        Text("Event data provided by TopDeck.gg", style = MaterialTheme.typography.labelSmall)
    }
}

@Composable
private fun TournamentCard(item: TournamentItem, onRegisterPress: () -> Unit) {
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(item.schedule.uppercase(), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
            Text(item.name, style = MaterialTheme.typography.titleLarge)
            item.fee?.let { Text("$it entry") }
            item.liveStatus?.let { status ->
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.size(8.dp).background(Color(0xFF9CCB9A), CircleShape))
                    Text(status, style = MaterialTheme.typography.bodyMedium)
                }
            }
            OutlinedButton(onClick = onRegisterPress) { Text("Register on TopDeck") }
        }
    }
}
