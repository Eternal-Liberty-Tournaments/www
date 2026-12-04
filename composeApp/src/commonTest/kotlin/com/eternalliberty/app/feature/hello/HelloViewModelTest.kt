package com.eternalliberty.app.feature.hello

import app.cash.turbine.test
import com.eternalliberty.app.testing.ViewModelTest
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertEquals

class HelloViewModelTest : ViewModelTest() {

    @Test
    fun onTapPress_incrementsCount() {
        val vm = HelloViewModel(greeting = "Hello")

        vm.onTapPress()
        vm.onTapPress()

        assertEquals(HelloUiState.Content("Hello", tapCount = 2), vm.state.value)
    }

    @Test
    fun onShowEventsPress_navigates() = runTest {
        val vm = HelloViewModel(greeting = "Hello")

        vm.effects.test {
            vm.onShowEventsPress()
            assertEquals(HelloEffect.NavigateToEvents, awaitItem())
        }
    }
}
