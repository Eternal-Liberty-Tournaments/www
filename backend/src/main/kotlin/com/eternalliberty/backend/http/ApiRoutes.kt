package com.eternalliberty.backend.http

import com.eternalliberty.shared.contract.NewNoteRequest
import com.eternalliberty.shared.contract.toDto
import com.eternalliberty.shared.domain.repository.NoteRepository
import com.eternalliberty.shared.domain.repository.TournamentRepository
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import com.eternalliberty.shared.domain.usecase.GetEventDetailUseCase
import com.eternalliberty.shared.domain.usecase.GetEventsUseCase
import com.eternalliberty.backend.application.usecase.PostNoteUseCase
import io.ktor.http.HttpStatusCode
import io.ktor.server.application.ApplicationCall
import io.ktor.server.request.header
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.routing.Route
import io.ktor.server.routing.get
import io.ktor.server.routing.post
import io.ktor.server.routing.route

/** Public REST API for the website and apps. Routes only translate HTTP <-> use cases <-> DTOs. */
fun Route.apiRoutes(
    getEvents: GetEventsUseCase,
    getEventDetail: GetEventDetailUseCase,
    tournaments: TournamentRepository,
    notes: NoteRepository,
    postNote: PostNoteUseCase,
    adminToken: String,
) {
    get("/events") {
        call.respondOutcome(getEvents()) { events -> events.map { it.toDto() } }
    }

    get("/events/{slug}") {
        call.respondOutcome(getEventDetail(call.parameters["slug"]!!)) { it.toDto() }
    }

    route("/tournaments/{id}") {
        get("/standings") {
            call.respondOutcome(tournaments.getStandings(call.parameters["id"]!!)) { rows -> rows.map { it.toDto() } }
        }

        get("/notes") {
            call.respondOutcome(notes.getNotes(call.parameters["id"]!!)) { list -> list.map { it.toDto() } }
        }

        // Staff only. Replace the shared token with real staff auth (Log in with TopDeck) later.
        post("/notes") {
            if (call.request.header("Authorization") != "Bearer $adminToken") {
                return@post call.respond(HttpStatusCode.Unauthorized)
            }
            val body = call.receive<NewNoteRequest>()
            if (body.tag.isBlank() || body.text.isBlank()) return@post call.respond(HttpStatusCode.BadRequest)
            val result = postNote(call.parameters["id"]!!, body.tag, body.text, body.sendPush)
            call.respondOutcome(result, HttpStatusCode.Created) { it.toDto() }
        }
    }
}

/** One place that maps domain outcomes to HTTP status codes. */
private suspend inline fun <T, reified R : Any> ApplicationCall.respondOutcome(
    outcome: Outcome<T>,
    successStatus: HttpStatusCode = HttpStatusCode.OK,
    toBody: (T) -> R,
) = when (outcome) {
    is Outcome.Success -> respond(successStatus, toBody(outcome.value))
    is Outcome.Failure -> respond(
        when (outcome.error) {
            DomainError.NotFound -> HttpStatusCode.NotFound
            DomainError.Unauthorized -> HttpStatusCode.Unauthorized
            DomainError.Network -> HttpStatusCode.BadGateway
            is DomainError.Unknown -> HttpStatusCode.InternalServerError
        }
    )
}
