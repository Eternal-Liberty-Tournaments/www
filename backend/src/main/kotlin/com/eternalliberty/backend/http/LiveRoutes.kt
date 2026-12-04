package com.eternalliberty.backend.http

import com.eternalliberty.shared.contract.ContractJson
import com.eternalliberty.shared.contract.LiveUpdateDto
import com.eternalliberty.shared.contract.toDto
import com.eternalliberty.shared.domain.usecase.ObserveTournamentLiveUseCase
import io.ktor.server.routing.Route
import io.ktor.server.sse.heartbeat
import io.ktor.server.sse.sse
import io.ktor.sse.ServerSentEvent
import kotlin.time.Duration.Companion.seconds

/**
 * GET /live/{id} — Server-Sent Events for websites and apps. Each message: event "update", data = LiveUpdateDto JSON.
 * Browser: new EventSource("https://api.eternal-liberty.com/live/<id>")
 */
fun Route.liveRoutes(observeLive: ObserveTournamentLiveUseCase) {
    sse("/live/{id}") {
        heartbeat { period = 20.seconds } // keeps proxies from closing idle connections
        val id = call.parameters["id"] ?: return@sse
        observeLive(id).collect { update ->
            send(ServerSentEvent(event = "update", data = ContractJson.encodeToString(LiveUpdateDto.serializer(), update.toDto())))
        }
    }
}
