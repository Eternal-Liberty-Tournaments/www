package com.eternalliberty.backend.application.service

import com.eternalliberty.backend.application.port.CatalogTournament
import com.eternalliberty.backend.application.port.TournamentCatalog
import com.eternalliberty.shared.domain.result.Outcome

/**
 * Used when no tournament platform is configured yet (e.g. before the API key is issued):
 * events defined in the database still show, just without tournaments.
 */
object NoTournamentCatalog : TournamentCatalog {
    override suspend fun ownedTournaments(): Outcome<List<CatalogTournament>> = Outcome.Success(emptyList())
}
