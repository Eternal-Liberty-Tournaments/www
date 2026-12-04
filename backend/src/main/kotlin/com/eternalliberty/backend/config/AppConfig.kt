package com.eternalliberty.backend.config

/** All configuration comes from environment variables (host secrets in production, .env locally). */
data class AppConfig(
    val port: Int,
    val topDeckApiKey: String,
    val topDeckWebhookSecret: String,
    val databaseUrl: String,
    val databaseUser: String,
    val databasePassword: String,
    val pushCredentialsPath: String?,
    val webOrigin: String,
    val adminToken: String,
) {
    companion object {
        fun fromEnv(env: Map<String, String> = System.getenv()) = AppConfig(
            port = env["PORT"]?.toInt() ?: 8080,
            topDeckApiKey = env.require("TOPDECK_API_KEY"),
            topDeckWebhookSecret = env.require("TOPDECK_WEBHOOK_SECRET"),
            databaseUrl = env.require("DATABASE_URL"),
            databaseUser = env.require("DATABASE_USER"),
            databasePassword = env.require("DATABASE_PASSWORD"),
            pushCredentialsPath = env["PUSH_CREDENTIALS_PATH"]?.takeIf { it.isNotBlank() },
            webOrigin = env["WEB_ORIGIN"] ?: "https://eternal-liberty.com",
            adminToken = env.require("ADMIN_TOKEN"),
        )

        private fun Map<String, String>.require(key: String) =
            this[key]?.takeIf { it.isNotBlank() } ?: error("Missing required env var $key")
    }
}
