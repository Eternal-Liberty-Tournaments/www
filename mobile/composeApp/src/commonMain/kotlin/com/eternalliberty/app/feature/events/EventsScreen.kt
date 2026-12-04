package com.eternalliberty.app.feature.events

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import org.koin.compose.viewmodel.koinViewModel

@Composable
fun EventsRoute(
    onNavigateToEventDetail: (slug: String) -> Unit,
    onNavigateBack: () -> Unit,
    viewModel: EventsViewModel = koinViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    LaunchedEffect(viewModel) {
        viewModel.effects.collect { effect ->
            when (effect) {
                is EventsEffect.NavigateToEventDetail -> onNavigateToEventDetail(effect.slug)
                EventsEffect.NavigateBack -> onNavigateBack()
            }
        }
    }

    EventsScreen(
        state = state,
        onEventPress = viewModel::onEventPress,
        onRetryPress = viewModel::onRetryPress,
        onRefreshPull = viewModel::onRefreshPull,
        onBackPress = viewModel::onBackPress,
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EventsScreen(
    state: EventsUiState,
    onEventPress: (String) -> Unit,
    onRetryPress: () -> Unit,
    onRefreshPull: () -> Unit,
    onBackPress: () -> Unit,
) {
    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBackPress) { Text("← Back") }
        Text("Events", style = MaterialTheme.typography.headlineMedium, color = MaterialTheme.colorScheme.primary)

        Box(Modifier.weight(1f).fillMaxWidth()) {
            when (state) {
                EventsUiState.Loading -> CircularProgressIndicator(Modifier.align(Alignment.Center))

                EventsUiState.Empty -> Text("Our next event will be announced soon.", Modifier.align(Alignment.Center))

                is EventsUiState.Error -> Column(
                    Modifier.align(Alignment.Center),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text(state.message)
                    Button(onClick = onRetryPress) { Text("Try again") }
                }

                is EventsUiState.Content -> PullToRefreshBox(isRefreshing = state.isRefreshing, onRefresh = onRefreshPull) {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        items(state.events, key = { it.slug }) { item ->
                            EventRow(item, onClick = { onEventPress(item.slug) })
                        }
                    }
                }
            }
        }

        Text("Event data provided by TopDeck.gg", style = MaterialTheme.typography.labelSmall)
    }
}

@Composable
private fun EventRow(item: EventItem, onClick: () -> Unit) {
    Card(Modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(item.title, style = MaterialTheme.typography.titleLarge)
            Text(item.subtitle, style = MaterialTheme.typography.bodyMedium)
            if (item.formats.isNotBlank()) Text(item.formats, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
        }
    }
}
