package com.eternalliberty.shared.contract

import com.eternalliberty.shared.domain.model.AccountRole
import com.eternalliberty.shared.domain.model.Profile
import kotlin.test.Test
import kotlin.test.assertEquals

/** Locks the account wire format used by web/src/data/contract.ts. */
class ProfileDtoTest {
    private val profile = Profile("u1", "Andre", "a@b.com", null, setOf(AccountRole.Admin), listOf("google"))

    @Test
    fun encodesProfile() {
        val json = ContractJson.encodeToString(ProfileDto.serializer(), profile.toDto())
        assertEquals("""{"userId":"u1","displayName":"Andre","email":"a@b.com","roles":["admin"],"linkedProviders":["google"]}""", json)
    }

    @Test
    fun roundTripsThroughDomain() {
        assertEquals(profile, profile.toDto().toDomain())
    }
}
