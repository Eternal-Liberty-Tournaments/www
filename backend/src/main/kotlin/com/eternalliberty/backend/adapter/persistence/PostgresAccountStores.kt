package com.eternalliberty.backend.adapter.persistence

import com.eternalliberty.backend.application.port.AccountStore
import com.eternalliberty.backend.application.port.AuthStateStore
import com.eternalliberty.backend.application.port.ExternalIdentity
import com.eternalliberty.backend.application.port.LoginAttempt
import com.eternalliberty.shared.domain.model.AccountRole
import com.eternalliberty.shared.domain.model.Profile
import com.eternalliberty.shared.domain.result.DomainError
import com.eternalliberty.shared.domain.result.Outcome
import java.sql.Timestamp
import java.time.Instant
import java.util.UUID

/** Users, their sign-in identities and roles (db/migrations/0003_accounts.sql). */
class PostgresAccountStore(private val db: PostgresDatabase) : AccountStore {

    override suspend fun userIdForIdentity(provider: String, subject: String): Outcome<String?> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("select user_id from user_identities where provider = ? and subject = ?").use { st ->
                st.setString(1, provider)
                st.setString(2, subject)
                st.executeQuery().use { rs -> if (rs.next()) rs.getString(1) else null }
            }
        }
    }

    override suspend fun createUser(identity: ExternalIdentity): Outcome<String> = dbCall {
        db.withConnection { c ->
            c.autoCommit = false
            try {
                val userId = UUID.randomUUID()
                c.prepareStatement("insert into users (id, email, display_name, avatar_url) values (?, ?, ?, ?)").use { st ->
                    st.setObject(1, userId)
                    st.setString(2, identity.email.takeIf { identity.emailVerified })
                    st.setString(3, identity.displayName?.take(60) ?: identity.email?.substringBefore('@') ?: "Player")
                    st.setString(4, identity.avatarUrl)
                    st.executeUpdate()
                }
                c.prepareStatement("insert into user_identities (user_id, provider, subject, email) values (?, ?, ?, ?)").use { st ->
                    st.setObject(1, userId)
                    st.setString(2, identity.provider)
                    st.setString(3, identity.subject)
                    st.setString(4, identity.email)
                    st.executeUpdate()
                }
                c.commit()
                userId.toString()
            } catch (e: Exception) {
                c.rollback()
                throw e
            } finally {
                c.autoCommit = true
            }
        }
    }

    override suspend fun refreshIdentity(identity: ExternalIdentity): Outcome<Unit> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("update user_identities set email = ?, last_sign_in_at = now() where provider = ? and subject = ?").use { st ->
                st.setString(1, identity.email)
                st.setString(2, identity.provider)
                st.setString(3, identity.subject)
                st.executeUpdate()
            }
            c.prepareStatement(
                "update users set avatar_url = coalesce(?, avatar_url) where id = (select user_id from user_identities where provider = ? and subject = ?)"
            ).use { st ->
                st.setString(1, identity.avatarUrl)
                st.setString(2, identity.provider)
                st.setString(3, identity.subject)
                st.executeUpdate()
            }
            Unit
        }
    }

    override suspend fun profile(userId: String): Outcome<Profile> {
        val id = userId.toUuidOrNull() ?: return Outcome.Failure(DomainError.NotFound)
        val result = dbCall {
            db.withConnection { c ->
                val base = c.prepareStatement("select display_name, email, avatar_url from users where id = ?").use { st ->
                    st.setObject(1, id)
                    st.executeQuery().use { rs -> if (rs.next()) Triple(rs.getString(1), rs.getString(2), rs.getString(3)) else null }
                } ?: return@withConnection null
                val providers = c.prepareStatement("select provider from user_identities where user_id = ? order by created_at").use { st ->
                    st.setObject(1, id)
                    st.executeQuery().use { rs -> buildList { while (rs.next()) add(rs.getString(1)) } }
                }
                val roles = c.prepareStatement("select distinct role from user_roles where user_id = ? and scope is null").use { st ->
                    st.setObject(1, id)
                    st.executeQuery().use { rs ->
                        buildSet { while (rs.next()) AccountRole.entries.firstOrNull { it.name.equals(rs.getString(1), true) }?.let(::add) }
                    }
                }
                Profile(userId, base.first ?: "Player", base.second, base.third, roles, providers)
            }
        }
        return when (result) {
            is Outcome.Failure -> result
            is Outcome.Success -> result.value?.let { Outcome.Success(it) } ?: Outcome.Failure(DomainError.NotFound)
        }
    }

    override suspend fun updateDisplayName(userId: String, displayName: String): Outcome<Unit> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("update users set display_name = ? where id = ?").use { st ->
                st.setString(1, displayName)
                st.setObject(2, UUID.fromString(userId))
                st.executeUpdate()
            }
            Unit
        }
    }

    override suspend fun deleteUser(userId: String): Outcome<Unit> = dbCall {
        db.withConnection { c ->
            // Identities, roles, sessions and device tokens go with it (on delete cascade).
            c.prepareStatement("delete from users where id = ?").use { st ->
                st.setObject(1, UUID.fromString(userId))
                st.executeUpdate()
            }
            Unit
        }
    }
}

/** Login attempts, one-time login codes and sessions. Only SHA-256 hashes of codes and tokens are stored. */
class PostgresAuthStateStore(private val db: PostgresDatabase) : AuthStateStore {

    override suspend fun saveAttempt(attempt: LoginAttempt): Outcome<Unit> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("delete from login_attempts where expires_at < now()").use { it.executeUpdate() }
            c.prepareStatement("insert into login_attempts (state, provider, code_verifier, return_to, expires_at) values (?, ?, ?, ?, ?)").use { st ->
                st.setString(1, attempt.state)
                st.setString(2, attempt.provider)
                st.setString(3, attempt.codeVerifier)
                st.setString(4, attempt.returnTo)
                st.setTimestamp(5, Timestamp.from(attempt.expiresAt))
                st.executeUpdate()
            }
            Unit
        }
    }

    override suspend fun takeAttempt(state: String): Outcome<LoginAttempt?> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("delete from login_attempts where state = ? returning provider, code_verifier, return_to, expires_at").use { st ->
                st.setString(1, state)
                st.executeQuery().use { rs ->
                    if (!rs.next()) null
                    else LoginAttempt(state, rs.getString(1), rs.getString(2), rs.getString(3), rs.getTimestamp(4).toInstant())
                }
            }
        }
    }

    override suspend fun saveLoginCode(codeHash: String, userId: String, expiresAt: Instant): Outcome<Unit> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("delete from login_codes where expires_at < now()").use { it.executeUpdate() }
            c.prepareStatement("insert into login_codes (code_hash, user_id, expires_at) values (?, ?, ?)").use { st ->
                st.setString(1, codeHash)
                st.setObject(2, UUID.fromString(userId))
                st.setTimestamp(3, Timestamp.from(expiresAt))
                st.executeUpdate()
            }
            Unit
        }
    }

    override suspend fun takeLoginCode(codeHash: String, now: Instant): Outcome<String?> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("delete from login_codes where code_hash = ? returning user_id, expires_at").use { st ->
                st.setString(1, codeHash)
                st.executeQuery().use { rs ->
                    if (rs.next() && rs.getTimestamp(2).toInstant().isAfter(now)) rs.getString(1) else null
                }
            }
        }
    }

    override suspend fun createSession(tokenHash: String, userId: String, expiresAt: Instant): Outcome<Unit> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("insert into sessions (token_hash, user_id, expires_at) values (?, ?, ?)").use { st ->
                st.setString(1, tokenHash)
                st.setObject(2, UUID.fromString(userId))
                st.setTimestamp(3, Timestamp.from(expiresAt))
                st.executeUpdate()
            }
            Unit
        }
    }

    override suspend fun userIdForSession(tokenHash: String, now: Instant): Outcome<String?> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("select user_id from sessions where token_hash = ? and expires_at > ?").use { st ->
                st.setString(1, tokenHash)
                st.setTimestamp(2, Timestamp.from(now))
                st.executeQuery().use { rs -> if (rs.next()) rs.getString(1) else null }
            }
        }
    }

    override suspend fun deleteSession(tokenHash: String): Outcome<Unit> = dbCall {
        db.withConnection { c ->
            c.prepareStatement("delete from sessions where token_hash = ?").use { st ->
                st.setString(1, tokenHash)
                st.executeUpdate()
            }
            Unit
        }
    }
}

private fun String.toUuidOrNull(): UUID? = runCatching { UUID.fromString(this) }.getOrNull()
