package com.eternalliberty.backend.adapter.topdeck

import com.eternalliberty.shared.domain.model.LiveUpdate
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class TopDeckSignatureVerifierTest {
    private val secret = "whsec_test_secret"
    private val now = 1_751_500_800_000L
    private val body = """{"id":"evt_1","type":"ping","created":1751500800000,"apiVersion":"2026-07","tid":null}"""
    private val verifier = TopDeckSignatureVerifier(secret, now = { now })

    private fun sign(t: Long, payload: String): String {
        val mac = Mac.getInstance("HmacSHA256").apply { init(SecretKeySpec(secret.toByteArray(), "HmacSHA256")) }
        return "t=$t,v1=" + mac.doFinal("$t.$payload".toByteArray()).joinToString("") { "%02x".format(it) }
    }

    @Test fun acceptsValidSignature() = assertTrue(verifier.verify(body.toByteArray(), sign(now, body)))
    @Test fun rejectsTamperedBody() = assertFalse(verifier.verify((body + " ").toByteArray(), sign(now, body)))
    @Test fun rejectsOldTimestamp() = assertFalse(verifier.verify(body.toByteArray(), sign(now - 10 * 60_000, body)))
    @Test fun rejectsMissingHeader() = assertFalse(verifier.verify(body.toByteArray(), null))
    @Test fun rejectsWrongSecret() =
        assertFalse(TopDeckSignatureVerifier("whsec_other", now = { now }).verify(body.toByteArray(), sign(now, body)))
}

class TopDeckWebhookMapperTest {
    private val mapper = TopDeckWebhookMapper()

    @Test
    fun mapsRoundPublished() {
        val event = mapper.map(
            """{"id":"evt_9","type":"round.published","created":1,"apiVersion":"2026-07","tid":"legacy-1",
               "tournament":{"name":"Legacy Championship","game":"Magic: The Gathering","format":"Legacy"},
               "data":{"round":4}}"""
        )

        assertEquals("evt_9", event.id)
        assertEquals("Legacy Championship", event.tournamentName)
        assertEquals(LiveUpdate.RoundPublished("legacy-1", 4), event.update)
    }

    @Test
    fun pingHasNoUpdate() {
        val event = mapper.map("""{"id":"evt_p","type":"ping","created":1,"apiVersion":"2026-07","tid":null,"tournament":null}""")

        assertNull(event.update)
    }
}
