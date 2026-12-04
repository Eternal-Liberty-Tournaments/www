package com.eternalliberty.backend.adapter.topdeck

import java.security.MessageDigest
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import kotlin.math.abs

/**
 * Verifies `X-TopDeck-Signature: t=<ms>,v1=<hex>`.
 * Signed string: "${t}.${rawBody}", HMAC-SHA256, hex, keyed with the full whsec_… secret.
 * Confirm the key handling with a `ping` from the TopDeck developer portal.
 */
class TopDeckSignatureVerifier(
    private val secret: String,
    private val toleranceMs: Long = 5 * 60 * 1000,
    private val now: () -> Long = System::currentTimeMillis,
) {
    fun verify(rawBody: ByteArray, header: String?): Boolean {
        if (header.isNullOrBlank()) return false
        val parts = header.split(',')
            .mapNotNull { it.split('=', limit = 2).takeIf { kv -> kv.size == 2 } }
            .associate { (k, v) -> k.trim() to v.trim() }
        val timestamp = parts["t"]?.toLongOrNull() ?: return false
        val given = parts["v1"] ?: return false
        if (abs(now() - timestamp) > toleranceMs) return false // replay protection

        val mac = Mac.getInstance("HmacSHA256").apply { init(SecretKeySpec(secret.toByteArray(), "HmacSHA256")) }
        mac.update("$timestamp.".toByteArray())
        val expected = mac.doFinal(rawBody).joinToString("") { "%02x".format(it) }

        return MessageDigest.isEqual(given.toByteArray(), expected.toByteArray()) // constant time
    }
}
