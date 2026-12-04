package com.eternalliberty.server.adapter.persistence

import com.eternalliberty.server.config.AppConfig
import com.zaxxer.hikari.HikariConfig
import com.zaxxer.hikari.HikariDataSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.sql.Connection

/**
 * Connection pool to any Postgres. If the host pools connections, use SESSION mode
 * (transaction pooling breaks JDBC prepared statements). Schema: database/migrations.
 */
class PostgresDatabase(config: AppConfig) {
    private val dataSource = HikariDataSource(HikariConfig().apply {
        jdbcUrl = config.databaseUrl
        username = config.databaseUser
        password = config.databasePassword
        maximumPoolSize = 5
    })

    suspend fun <T> withConnection(block: (Connection) -> T): T = withContext(Dispatchers.IO) {
        dataSource.connection.use(block)
    }
}
