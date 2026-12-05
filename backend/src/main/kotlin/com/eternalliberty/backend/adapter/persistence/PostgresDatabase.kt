package com.eternalliberty.backend.adapter.persistence

import com.eternalliberty.backend.config.AppConfig
import com.zaxxer.hikari.HikariConfig
import com.zaxxer.hikari.HikariDataSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.sql.Connection

/**
 * Connection pool to any Postgres. If the host pools connections, use SESSION mode
 * (transaction pooling breaks JDBC prepared statements). Schema: db/migrations.
 */
class PostgresDatabase(config: AppConfig) {
    private val dataSource = HikariDataSource(HikariConfig().apply {
        jdbcUrl = config.databaseUrl
        username = config.databaseUser
        password = config.databasePassword
        maximumPoolSize = 5
        minimumIdle = 2
        // The hosted pooler closes idle connections; keep ours warm and recycle them before it does, so a request
        // never waits on reconnecting (that was the occasional multi-second delay).
        keepaliveTime = 60_000
        idleTimeout = 120_000
        maxLifetime = 300_000
        connectionTimeout = 5_000
    })

    suspend fun <T> withConnection(block: (Connection) -> T): T = withContext(Dispatchers.IO) {
        dataSource.connection.use(block)
    }
}
