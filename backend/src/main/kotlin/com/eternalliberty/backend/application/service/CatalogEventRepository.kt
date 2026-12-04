package com.eternalliberty.backend.application.service

import com.eternalliberty.backend.application.port.CatalogTournament
import com.eternalliberty.backend.application.port.EventDefinition
import com.eternalliberty.backend.application.port.EventDefinitionStore
import com.eternalliberty.backend.application.port.TournamentCatalog
import com.eternalliberty.backend.application.port.TournamentSettings
import com.eternalliberty.shared.domain.model.Event
import com.eternalliberty.shared.domain.repository.EventRepository
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome

/**
 * Backend implementation of the domain's EventRepository.
 *
 * Tournaments come from the platform (only the organizer's own, so only ELT's).
 * Events are defined by staff in our database as a name + venue + date window:
 *  - a tournament whose venue-local start date falls inside an event's window belongs to that event;
 *  - a tournament outside every window is shown as its own single-tournament event (slug = tournament id),
 *    so nothing ELT creates on the platform is ever hidden by mistake.
 * Staff can mark tournaments as side events or hide them via tournament settings.
 */
class CatalogEventRepository(
    private val catalog: TournamentCatalog,
    private val definitions: EventDefinitionStore,
) : EventRepository {

    override suspend fun getEvents(): Outcome<List<Event>> {
        val tournaments = when (val r = catalog.ownedTournaments()) {
            is Outcome.Success -> r.value
            is Outcome.Failure -> return r
        }
        val events = when (val r = definitions.eventDefinitions()) {
            is Outcome.Success -> r.value
            is Outcome.Failure -> return r
        }
        val settings = when (val r = definitions.tournamentSettings()) {
            is Outcome.Success -> r.value.associateBy { it.tournamentId }
            is Outcome.Failure -> return r
        }
        return Outcome.Success(group(tournaments, events, settings))
    }

    override suspend fun getEvent(slug: String): Outcome<Event> = when (val all = getEvents()) {
        is Outcome.Success -> all.value.firstOrNull { it.slug == slug }?.let { Outcome.Success(it) }
            ?: Outcome.Failure(DomainError.NotFound)
        is Outcome.Failure -> all
    }

    internal fun group(
        catalog: List<CatalogTournament>,
        definitions: List<EventDefinition>,
        settings: Map<String, TournamentSettings>,
    ): List<Event> {
        val visible = catalog
            .filterNot { settings[it.tournament.id]?.hidden == true }
            .map { entry ->
                val override = settings[entry.tournament.id]
                if (override == null) entry else entry.copy(tournament = entry.tournament.copy(isMainEvent = override.isMainEvent))
            }

        val claimed = mutableSetOf<String>()
        val defined = definitions.map { def ->
            val inWindow = visible.filter { it.tournament.startsAt.date in def.startDate..def.endDate }
            claimed += inWindow.map { it.tournament.id }
            Event(
                slug = def.slug, name = def.name, venue = def.venue, city = def.city,
                startDate = def.startDate, endDate = def.endDate, registrationUrl = def.registrationUrl,
                tournaments = inWindow.map { it.tournament }.sortedBy { it.startsAt },
            )
        }

        val standalone = visible.filterNot { it.tournament.id in claimed }.map { entry ->
            val t = entry.tournament
            Event(
                slug = t.id, name = t.name,
                venue = entry.venueName ?: "Venue to be announced", city = entry.city ?: "",
                startDate = t.startsAt.date, endDate = t.startsAt.date,
                registrationUrl = null, tournaments = listOf(t),
            )
        }

        return (defined + standalone).sortedBy { it.startDate }
    }
}
