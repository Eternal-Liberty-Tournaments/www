package com.eternalliberty.backend.http

import com.eternalliberty.backend.adapter.topdeck.TopDeckSignatureVerifier
import com.eternalliberty.backend.adapter.topdeck.TopDeckWebhookMapper
import com.eternalliberty.backend.application.usecase.HandlePlatformEventUseCase
import io.ktor.http.HttpStatusCode
import io.ktor.server.request.header
import io.ktor.server.request.receive
import io.ktor.server.response.respond
import io.ktor.server.routing.Route
import io.ktor.server.routing.post
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlinx.serialization.SerializationException
import org.slf4j.LoggerFactory

private val log = LoggerFactory.getLogger("TopDeckWebhook")

/**
 * POST /webhooks/topdeck — register this URL in the TopDeck developer portal.
 * TopDeck needs a 2xx within 10 seconds: verify and acknowledge first, then process in the background.
 */
fun Route.topDeckWebhookRoutes(
    verifier: TopDeckSignatureVerifier,
    mapper: TopDeckWebhookMapper,
    handlePlatformEvent: HandlePlatformEventUseCase,
    background: CoroutineScope,
) {
    post("/webhooks/topdeck") {
        val raw = call.receive<ByteArray>() // raw bytes: the signature covers the exact body
        if (!verifier.verify(raw, call.request.header("X-TopDeck-Signature"))) {
            return@post call.respond(HttpStatusCode.Unauthorized)
        }

        val event = try {
            mapper.map(raw.decodeToString())
        } catch (e: SerializationException) {
            log.warn("Unparseable TopDeck delivery", e)
            return@post call.respond(HttpStatusCode.BadRequest)
        }

        call.respond(HttpStatusCode.OK)

        background.launch {
            runCatching { handlePlatformEvent(event) }
                .onSuccess { log.info("${event.type} ${event.id}: $it") }
                .onFailure { log.error("Failed handling ${event.type} ${event.id}", it) }
        }
    }
}
