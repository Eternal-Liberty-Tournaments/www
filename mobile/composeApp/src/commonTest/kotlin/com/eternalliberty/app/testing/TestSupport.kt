package com.eternalliberty.app.testing

import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.shared.domain.model.Standing
import com.eternalliberty.shared.domain.model.Tournament
import com.eternalliberty.shared.domain.model.TournamentStatus
import com.eternalliberty.shared.domain.repository.EventRepository
import com.eternalliberty.shared.domain.repository.TournamentRepository
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain
import kotlinx.datetime.LocalDate
import kotlinx.datetime.LocalDateTime
import kotlin.test.AfterTest
import kotlin.test.BeforeTest

/** viewModelScope runs on Dispatchers.Main; swap it for a test dispatcher. */
@OptIn(ExperimentalCoroutinesApi::class)
abstract class ViewModelTest {
    @BeforeTest fun setUpMain() = Dispatchers.setMain(UnconfinedTestDispatcher())
    @AfterTest fun tearDownMain() = Dispatchers.resetMain()
}

class FakeEventRepository : EventRepository {
    var events: Outcome<List<Event>> = Outcome.Success(emptyList())
    override suspend fun getEvents() = events
    override suspend fun getEvent(slug: String): Outcome<Event> = when (val all = events) {
        is Outcome.Success -> all.value.firstOrNull { it.slug == slug }?.let { Outcome.Success(it) } ?: Outcome.Failure(DomainError.NotFound)
        is Outcome.Failure -> all
    }
}

class FakeTournamentRepository : TournamentRepository {
    val live = MutableSharedFlow<LiveUpdate>(extraBufferCapacity = 16)
    override suspend fun getStandings(tournamentId: String) = Outcome.Success(emptyList<Standing>())
    override fun observeLiveUpdates(tournamentId: String): Flow<LiveUpdate> = live.filter { it.tournamentId == tournamentId }
}

fun testTournament(id: String = "legacy-1", isMain: Boolean = true) = Tournament(
    id = id, name = "The Philadelphia Legacy Championship", format = "Legacy",
    startsAt = LocalDateTime.parse("2027-02-06T10:30"), entryFeeCents = 10000, playerCap = 128,
    registeredCount = null, status = TournamentStatus.NotStarted, isMainEvent = isMain,
)

fun testEvent(slug: String = "philadelphia-2027", tournaments: List<Tournament> = listOf(testTournament())) = Event(
    slug = slug, name = "Eternal Liberty Philadelphia", venue = "Hamilton's Hand", city = "Philadelphia, PA",
    startDate = LocalDate.parse("2027-02-05"), endDate = LocalDate.parse("2027-02-07"),
    registrationUrl = "https://topdeck.gg/conventions/eternal-liberty-philadelphia/", tournaments = tournaments,
)
