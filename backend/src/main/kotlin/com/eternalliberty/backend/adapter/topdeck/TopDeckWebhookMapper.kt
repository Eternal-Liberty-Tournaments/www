package com.eternalliberty.backend.adapter.topdeck

import com.eternalliberty.shared.domain.model.LiveUpdate
import com.eternalliberty.backend.application.port.IncomingPlatformEvent
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonPrimitive

/** TopDeck's delivery envelope (apiVersion 2026-07). See https://topdeck.gg/docs/webhooks */
@Serializable
internal data class TopDeckWebhookEnvelope(
    val id: String,
    val type: String,
    val created: Long,
    val apiVersion: String,
    val tid: String? = null,
    val tournament: Tournament? = null,
    val data: JsonObject = JsonObject(emptyMap()),
) {
    @Serializable
    data class Tournament(val name: String, val game: String? = null, val format: String? = null)
}

/** Translates TopDeck's vocabulary into ours. The rest of the server never sees TopDeck types. */
class TopDeckWebhookMapper {
    private val json = Json { ignoreUnknownKeys = true }

    fun map(rawBody: String): IncomingPlatformEvent {
        val envelope = json.decodeFromString<TopDeckWebhookEnvelope>(rawBody)
        return IncomingPlatformEvent(
            id = envelope.id,
            type = envelope.type,
            tournamentId = envelope.tid,
            tournamentName = envelope.tournament?.name,
            occurredAtMs = envelope.created,
            update = envelope.toLiveUpdate(),
            rawPayload = rawBody,
        )
    }

    // NOTE: field names inside `data` (round, table, registeredCount) are assumptions.
    // Log a few real deliveries and adjust here — nothing else in the codebase needs to change.
    private fun TopDeckWebhookEnvelope.toLiveUpdate(): LiveUpdate? {
        val tid = tid ?: return null
        val round = data["round"]?.jsonPrimitive?.intOrNull
        return when (type) {
            "tournament.checkin_started" -> LiveUpdate.CheckInStarted(tid)
            "round.published" -> LiveUpdate.RoundPublished(tid, round ?: 0)
            "round.started" -> LiveUpdate.RoundStarted(tid, round ?: 0, data["secondsLeft"]?.jsonPrimitive?.intOrNull)
            "round.ended" -> LiveUpdate.RoundEnded(tid, round ?: 0)
            "match.result_reported" -> LiveUpdate.ResultReported(tid, round, data["table"]?.jsonPrimitive?.intOrNull)
            "player.registered", "player.dropped" ->
                LiveUpdate.RegistrationChanged(tid, data["registeredCount"]?.jsonPrimitive?.intOrNull)
            "tournament.finished" -> LiveUpdate.Finished(tid)
            else -> null // ping and anything new
        }
    }
}
