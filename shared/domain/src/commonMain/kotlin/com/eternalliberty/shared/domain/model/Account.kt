package com.eternalliberty.shared.domain.model

/** Account-wide roles. Everyone signed in is a player; per-tournament staff roles come with staff management. */
enum class AccountRole { Admin }

/** The signed-in person as the apps and site see them. Sign-in providers are listed by id ("google", "topdeck"). */
data class Profile(
    val userId: String,
    val displayName: String,
    val email: String?,
    val avatarUrl: String?,
    val roles: Set<AccountRole>,
    val linkedProviders: List<String>,
) {
    val isAdmin: Boolean get() = AccountRole.Admin in roles
}
