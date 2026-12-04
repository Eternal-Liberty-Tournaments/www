package com.eternalliberty.shared.domain.usecase

import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Tournament
import com.eternalliberty.shared.domain.repository.EventRepository
import com.eternalliberty.shared.domain.repository.TournamentRepository
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.shared.domain.result.map
import kotlinx.coroutines.flow.Flow
import kotlinx.datetime.LocalDate

/**
 * One class per business operation, invoked like a function: `getUpcomingEvents()`.
 * Use cases hold the rules ("what counts as upcoming"), so ViewModels and routes stay thin.
 */
class GetUpcomingEventsUseCase(
    private val events: EventRepository,
    private val today: () -> LocalDate,
) {
    suspend operator fun invoke(): Outcome<List<Event>> =
        events.getEvents().map { all ->
            val date = today()
            all.filter { it.isUpcomingOn(date) }.sortedBy { it.startDate }
        }
}

/** Every event, upcoming and past, oldest first (the website splits them; the API returns all). */
class GetEventsUseCase(private val events: EventRepository) {
    suspend operator fun invoke(): Outcome<List<Event>> = events.getEvents().map { all -> all.sortedBy { it.startDate } }
}

/** Main events first, then by start time. */
class GetEventDetailUseCase(private val events: EventRepository) {
    suspend operator fun invoke(slug: String): Outcome<Event> =
        events.getEvent(slug).map { event ->
            event.copy(tournaments = event.tournaments.sortedWith(mainEventsFirst))
        }

    private val mainEventsFirst = compareByDescending<Tournament> { it.isMainEvent }.thenBy { it.startsAt }
}

class ObserveTournamentLiveUseCase(private val tournaments: TournamentRepository) {
    operator fun invoke(tournamentId: String): Flow<LiveUpdate> = tournaments.observeLiveUpdates(tournamentId)
}
