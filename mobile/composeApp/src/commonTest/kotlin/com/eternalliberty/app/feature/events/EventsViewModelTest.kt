package com.eternalliberty.app.feature.events

import app.cash.turbine.test
import com.eternalliberty.app.testing.FakeEventRepository
import com.eternalliberty.app.testing.ViewModelTest
import com.eternalliberty.app.testing.testEvent
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.shared.domain.usecase.GetUpcomingEventsUseCase
import kotlinx.coroutines.test.runTest
import kotlinx.datetime.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertIs

class EventsViewModelTest : ViewModelTest() {

    private val repo = FakeEventRepository()
    private fun viewModel() = EventsViewModel(GetUpcomingEventsUseCase(repo) { LocalDate.parse("2026-12-04") })

    @Test
    fun opening_withEvents_showsContent() {
        repo.events = Outcome.Success(listOf(testEvent()))

        val state = viewModel().state.value

        assertIs<EventsUiState.Content>(state)
        assertEquals("Eternal Liberty Philadelphia", state.events.single().title)
        assertEquals("Feb 5–7, 2027 · Hamilton's Hand, Philadelphia, PA", state.events.single().subtitle)
    }

    @Test
    fun opening_withNoEvents_showsEmpty() {
        assertEquals(EventsUiState.Empty, viewModel().state.value)
    }

    @Test
    fun onRetryPress_afterNetworkError_recovers() {
        repo.events = Outcome.Failure(DomainError.Network)
        val vm = viewModel()
        assertIs<EventsUiState.Error>(vm.state.value)

        repo.events = Outcome.Success(listOf(testEvent()))
        vm.onRetryPress()

        assertIs<EventsUiState.Content>(vm.state.value)
    }

    @Test
    fun onEventPress_navigatesToDetail() = runTest {
        val vm = viewModel()

        vm.effects.test {
            vm.onEventPress("philadelphia-2027")
            assertEquals(EventsEffect.NavigateToEventDetail("philadelphia-2027"), awaitItem())
        }
    }
}
