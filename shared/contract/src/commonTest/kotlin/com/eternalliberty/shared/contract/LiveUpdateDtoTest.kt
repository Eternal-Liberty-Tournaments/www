package com.eternalliberty.shared.contract

import kotlin.test.Test
import kotlin.test.assertEquals

/** Locks the wire format: the website's TypeScript types depend on these exact JSON shapes. */
class LiveUpdateDtoTest {

    @Test
    fun encodesWithTypeDiscriminator() {
        val json = ContractJson.encodeToString(LiveUpdateDto.serializer(), LiveUpdateDto.RoundPublished("legacy-1", 4))

        assertEquals("""{"type":"round.published","tournamentId":"legacy-1","round":4}""", json)
    }

    @Test
    fun roundTripsThroughDomain() {
        val dto: LiveUpdateDto = LiveUpdateDto.RoundStarted("vintage-1", 2, clockSecondsLeft = 3000)

        assertEquals(dto, dto.toDomain().toDto())
    }
}
