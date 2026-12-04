package com.eternalliberty.backend.http

import com.eternalliberty.backend.application.usecase.ProfileUseCases
import com.eternalliberty.backend.application.usecase.SignInUseCases
import com.eternalliberty.shared.contract.LoginCodeRequest
import com.eternalliberty.shared.contract.SessionDto
import com.eternalliberty.shared.contract.UpdateProfileRequest
import com.eternalliberty.shared.contract.toDto
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.server.application.ApplicationCall
import io.ktor.server.request.header
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.response.respondRedirect
import io.ktor.server.response.respondText
import io.ktor.server.routing.Route
import io.ktor.server.routing.delete
import io.ktor.server.routing.get
import io.ktor.server.routing.patch
import io.ktor.server.routing.post
import io.ktor.server.routing.route

/** The bearer token from `Authorization: Bearer …`, if any. */
fun ApplicationCall.bearerToken(): String? =
    request.header(HttpHeaders.Authorization)?.takeIf { it.startsWith("Bearer ", ignoreCase = true) }?.substring(7)?.trim()

/** Sign-in (provider redirects, login code → session) and the signed-in person's own profile. */
fun Route.accountRoutes(signIn: SignInUseCases, profiles: ProfileUseCases) {
    route("/auth") {
        /** Which sign-in buttons to show. Empty until a provider is configured. */
        get("/providers") { call.respond(signIn.availableProviders) }

        get("/{provider}/start") {
            val returnTo = call.request.queryParameters["return_to"]
                ?: return@get call.respondText("return_to is required", status = HttpStatusCode.BadRequest)
            when (val r = signIn.start(call.parameters["provider"]!!, returnTo)) {
                is Outcome.Success -> call.respondRedirect(r.value)
                is Outcome.Failure -> when (r.error) {
                    DomainError.NotFound -> call.respondText("Unknown sign-in provider", status = HttpStatusCode.NotFound)
                    DomainError.Unauthorized -> call.respondText("return_to is not allowed", status = HttpStatusCode.BadRequest)
                    else -> call.respondText("Sign-in is unavailable right now", status = HttpStatusCode.ServiceUnavailable)
                }
            }
        }

        get("/{provider}/callback") {
            val q = call.request.queryParameters
            when (val r = signIn.complete(call.parameters["provider"]!!, q["state"], q["code"], q["error"])) {
                is SignInUseCases.Completion.Redirect -> call.respondRedirect(r.url)
                SignInUseCases.Completion.InvalidAttempt ->
                    call.respondText("This sign-in link has expired. Please go back and try again.", status = HttpStatusCode.BadRequest)
            }
        }

        post("/session") {
            val body = call.receive<LoginCodeRequest>()
            when (val r = signIn.exchangeLoginCode(body.code)) {
                is Outcome.Success -> call.respond(SessionDto(r.value.first, r.value.second.toDto()))
                is Outcome.Failure -> call.respond(if (r.error == DomainError.Unauthorized) HttpStatusCode.Unauthorized else HttpStatusCode.InternalServerError)
            }
        }

        post("/logout") {
            call.bearerToken()?.let { signIn.signOut(it) }
            call.respond(HttpStatusCode.NoContent)
        }
    }

    route("/me") {
        get {
            val userId = signIn.authenticate(call.bearerToken()) ?: return@get call.respond(HttpStatusCode.Unauthorized)
            call.respondProfile(profiles.get(userId))
        }

        patch {
            val userId = signIn.authenticate(call.bearerToken()) ?: return@patch call.respond(HttpStatusCode.Unauthorized)
            call.respondProfile(profiles.rename(userId, call.receive<UpdateProfileRequest>().displayName))
        }

        delete {
            val userId = signIn.authenticate(call.bearerToken()) ?: return@delete call.respond(HttpStatusCode.Unauthorized)
            when (profiles.delete(userId)) {
                is Outcome.Success -> call.respond(HttpStatusCode.NoContent)
                is Outcome.Failure -> call.respond(HttpStatusCode.InternalServerError)
            }
        }
    }
}

private suspend fun ApplicationCall.respondProfile(result: Outcome<com.eternalliberty.shared.domain.model.Profile>) = when (result) {
    is Outcome.Success -> respond(result.value.toDto())
    is Outcome.Failure -> respond(
        when (val e = result.error) {
            DomainError.NotFound, DomainError.Unauthorized -> HttpStatusCode.Unauthorized
            is DomainError.Unknown -> if (e.message == "invalid_display_name") HttpStatusCode.BadRequest else HttpStatusCode.InternalServerError
            DomainError.Network -> HttpStatusCode.BadGateway
        }
    )
}
