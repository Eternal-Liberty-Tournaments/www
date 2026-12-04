package com.eternalliberty.backend.application.service

import com.eternalliberty.backend.application.port.CatalogTournament
import com.eternalliberty.backend.application.port.EventDefinition
import com.eternalliberty.backend.application.port.EventDefinitionStore
import com.eternalliberty.backend.application.port.TournamentCatalog
import com.eternalliberty.backend.application.port.TournamentSettings
import com.eternalliberty.shared.domain.model.Tournament
import com.eternalliberty.shared.domain.model.TournamentStatus
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import kotlinx.coroutines.test.runTest
import kotlinx.datetime.LocalDate
import kotlinx.datetime.LocalDateTime
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse

class CatalogEventRepositoryTest {

    private fun tournament(id: String, startsAt: String) = CatalogTournament(
        tournament = Tournament(
            id = id, name = id, format = "Legacy", startsAt = LocalDateTime.parse(startsAt),
            entryFeeCents = 10500, playerCap = 128, registeredCount = 40,
            status = TournamentStatus.NotStarted, isMainEvent = true,
        ),
        venueName = "Hamilton's Hand", city = "Philadelphia, PA",
    )

    private val philly = EventDefinition(
        slug = "philadelphia-2027", name = "Eternal Liberty Philadelphia", venue = "Hamilton's Hand",
        city = "Philadelphia, PA", startDate = LocalDate.parse("2027-02-05"), endDate = LocalDate.parse("2027-02-07"),
        registrationUrl = "https://topdeck.gg/conventions/eternal-liberty-philadelphia/",
    )

    private class Fakes(
        var tournaments: Outcome<List<CatalogTournament>>,
        var definitions: List<EventDefinition>,
        var settings: List<TournamentSettings> = emptyList(),
    ) : TournamentCatalog, EventDefinitionStore {
        override suspend fun ownedTournaments() = tournaments
        override suspend fun eventDefinitions() = Outcome.Success(definitions)
        override suspend fun tournamentSettings() = Outcome.Success(settings)
    }

    @Test
    fun tournamentsInsideWindow_joinTheEvent_othersBecomeStandalone() = runTest {
        val fakes = Fakes(
            Outcome.Success(listOf(
                tournament("vintage", "2027-02-07T10:30"),
                tournament("legacy", "2027-02-06T10:30"),
                tournament("weekly", "2027-03-10T19:00"),
            )),
            listOf(philly),
        )
        val repo = CatalogEventRepository(fakes, fakes)

        val events = (repo.getEvents() as Outcome.Success).value

        assertEquals(listOf("philadelphia-2027", "weekly"), events.map { it.slug })
        assertEquals(listOf("legacy", "vintage"), events.first().tournaments.map { it.id })
        assertEquals("Hamilton's Hand", events.last().venue)
    }

    @Test
    fun definedEventWithNoTournamentsYet_isStillListed() = runTest {
        val fakes = Fakes(Outcome.Success(emptyList()), listOf(philly))

        val events = (CatalogEventRepository(fakes, fakes).getEvents() as Outcome.Success).value

        assertEquals(listOf("philadelphia-2027"), events.map { it.slug })
    }

    @Test
    fun settingsCanHideOrDemoteTournaments() = runTest {
        val fakes = Fakes(
            Outcome.Success(listOf(tournament("legacy", "2027-02-06T10:30"), tournament("pod", "2027-02-05T09:00"), tournament("test", "2027-02-05T08:00"))),
            listOf(philly),
            settings = listOf(TournamentSettings("pod", isMainEvent = false, hidden = false), TournamentSettings("test", isMainEvent = true, hidden = true)),
        )

        val event = (CatalogEventRepository(fakes, fakes).getEvent("philadelphia-2027") as Outcome.Success).value

        assertEquals(listOf("pod", "legacy"), event.tournaments.map { it.id })
        assertFalse(event.tournaments.first { it.id == "pod" }.isMainEvent)
    }

    @Test
    fun platformFailure_isPassedThrough() = runTest {
        val fakes = Fakes(Outcome.Failure(DomainError.Unauthorized), listOf(philly))

        assertEquals(Outcome.Failure(DomainError.Unauthorized), CatalogEventRepository(fakes, fakes).getEvents())
    }
}
