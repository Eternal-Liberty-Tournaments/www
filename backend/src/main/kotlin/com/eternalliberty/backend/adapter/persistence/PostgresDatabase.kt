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
    })

    suspend fun <T> withConnection(block: (Connection) -> T): T = withContext(Dispatchers.IO) {
        dataSource.connection.use(block)
    }
}
