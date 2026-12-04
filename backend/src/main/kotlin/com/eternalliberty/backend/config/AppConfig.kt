package com.eternalliberty.backend.config

import java.time.ZoneId

/** All configuration comes from environment variables (host secrets in production, .env locally). */
data class AppConfig(
    val port: Int,
    /** Null until the key is issued: the site then shows events from the database without tournaments. */
    val topDeckApiKey: String?,
    /** Null until the webhook endpoint is registered in TopDeck; the webhook route then answers 503. */
    val topDeckWebhookSecret: String?,
    val databaseUrl: String,
    val databaseUser: String,
    val databasePassword: String,
    val pushCredentialsPath: String?,
    val webOrigins: List<String>,
    val adminToken: String,
    /** Time zone of the venues; platform timestamps are converted to venue-local schedule times. */
    val venueZone: ZoneId,
    /** This API's public address; sign-in providers send people back to `<publicUrl>/auth/<provider>/callback`. */
    val publicUrl: String,
    /** Null until a Google OAuth client is created; "Continue with Google" is hidden until then. */
    val googleClientId: String?,
    val googleClientSecret: String?,
) {
    companion object {
        fun fromEnv(env: Map<String, String> = System.getenv()) = AppConfig(
            port = env["PORT"]?.toInt() ?: 8080,
            topDeckApiKey = env["TOPDECK_API_KEY"]?.takeIf { it.isNotBlank() },
            topDeckWebhookSecret = env["TOPDECK_WEBHOOK_SECRET"]?.takeIf { it.isNotBlank() },
            databaseUrl = env.require("DATABASE_URL"),
            databaseUser = env.require("DATABASE_USER"),
            databasePassword = env.require("DATABASE_PASSWORD"),
            pushCredentialsPath = env["PUSH_CREDENTIALS_PATH"]?.takeIf { it.isNotBlank() },
            // Comma-separated, e.g. "https://eternal-liberty.com,https://eternal-liberty-web.fly.dev"
            webOrigins = (env["WEB_ORIGINS"] ?: "https://eternal-liberty.com").split(',').map { it.trim() }.filter { it.isNotEmpty() },
            adminToken = env.require("ADMIN_TOKEN"),
            venueZone = ZoneId.of(env["VENUE_TIME_ZONE"] ?: "America/New_York"),
            publicUrl = env["PUBLIC_URL"]?.takeIf { it.isNotBlank() }?.trimEnd('/') ?: "https://api.eternal-liberty.com",
            googleClientId = env["GOOGLE_CLIENT_ID"]?.takeIf { it.isNotBlank() },
            googleClientSecret = env["GOOGLE_CLIENT_SECRET"]?.takeIf { it.isNotBlank() },
        )

        private fun Map<String, String>.require(key: String) =
            this[key]?.takeIf { it.isNotBlank() } ?: error("Missing required env var $key")
    }
}
