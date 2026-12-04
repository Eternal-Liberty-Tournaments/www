package com.eternalliberty.app.feature.eventdetail

import app.cash.turbine.test
import com.eternalliberty.app.testing.FakeEventRepository
import com.eternalliberty.app.testing.FakeTournamentRepository
import com.eternalliberty.app.testing.ViewModelTest
import com.eternalliberty.app.testing.testEvent
import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.shared.domain.usecase.GetEventDetailUseCase
import com.eternalliberty.shared.domain.usecase.ObserveTournamentLiveUseCase
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class EventDetailViewModelTest : ViewModelTest() {

    private val events = FakeEventRepository().apply { this.events = Outcome.Success(listOf(testEvent())) }
    private val tournaments = FakeTournamentRepository()

    private fun viewModel(slug: String = "philadelphia-2027") = EventDetailViewModel(
        slug, GetEventDetailUseCase(events), ObserveTournamentLiveUseCase(tournaments),
    )

    @Test
    fun opening_showsEventAndTournaments() {
        val state = viewModel().state.value

        assertIs<EventDetailUiState.Content>(state)
        assertEquals("Sat 10:30 AM", state.tournaments.single().schedule)
        assertEquals("$100", state.tournaments.single().fee)
    }

    @Test
    fun opening_unknownSlug_showsError() {
        assertIs<EventDetailUiState.Error>(viewModel(slug = "nope").state.value)
    }

    @Test
    fun onLiveUpdateReceived_updatesMatchingTournament() {
        val vm = viewModel()

        vm.onLiveUpdateReceived(LiveUpdate.RoundPublished("legacy-1", round = 3))

        val state = vm.state.value as EventDetailUiState.Content
        assertEquals("Round 3 pairings are up", state.tournaments.single().liveStatus)
    }

    @Test
    fun liveStream_feedsOnLiveUpdateReceived() {
        val vm = viewModel()

        tournaments.live.tryEmit(LiveUpdate.CheckInStarted("legacy-1"))

        val state = vm.state.value as EventDetailUiState.Content
        assertEquals("Check-in is open", state.tournaments.single().liveStatus)
    }

    @Test
    fun onTournamentRegisterPress_opensTopDeck() = runTest {
        val vm = viewModel()

        vm.effects.test {
            vm.onTournamentRegisterPress("legacy-1")
            assertEquals(EventDetailEffect.OpenUrl("https://topdeck.gg/event/legacy-1"), awaitItem())
        }
    }
}
