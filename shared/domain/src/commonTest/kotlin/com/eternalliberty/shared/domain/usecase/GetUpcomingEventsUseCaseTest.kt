package com.eternalliberty.shared.domain.usecase

import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.repository.EventRepository
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import kotlinx.coroutines.test.runTest
import kotlinx.datetime.LocalDate
import kotlin.test.Test
import kotlin.test.assertEquals

class GetUpcomingEventsUseCaseTest {

    private fun event(slug: String, start: String, end: String) = Event(
        slug = slug, name = slug, venue = "Hamilton's Hand", city = "Philadelphia, PA",
        startDate = LocalDate.parse(start), endDate = LocalDate.parse(end),
        registrationUrl = null, tournaments = emptyList(),
    )

    private class FakeEvents(private val result: Outcome<List<Event>>) : EventRepository {
        override suspend fun getEvents() = result
        override suspend fun getEvent(slug: String) = Outcome.Failure(DomainError.NotFound)
    }

    @Test
    fun keepsOnlyEventsEndingTodayOrLater_sortedByStart() = runTest {
        val past = event("past", "2026-01-10", "2026-01-11")
        val endsToday = event("today", "2026-12-02", "2026-12-04")
        val later = event("later", "2027-06-01", "2027-06-02")
        val philly = event("philly", "2027-02-05", "2027-02-07")
        val useCase = GetUpcomingEventsUseCase(
            FakeEvents(Outcome.Success(listOf(later, past, philly, endsToday))),
            today = { LocalDate.parse("2026-12-04") },
        )

        val result = useCase()

        assertEquals(Outcome.Success(listOf(endsToday, philly, later)), result)
    }

    @Test
    fun passesFailuresThrough() = runTest {
        val useCase = GetUpcomingEventsUseCase(FakeEvents(Outcome.Failure(DomainError.Network))) { LocalDate.parse("2026-12-04") }

        assertEquals(Outcome.Failure(DomainError.Network), useCase())
    }
}
