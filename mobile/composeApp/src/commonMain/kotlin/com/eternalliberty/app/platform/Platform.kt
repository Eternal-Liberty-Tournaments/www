package com.eternalliberty.app.platform

import io.ktor.client.engine.HttpClientEngine

/** Things only the platform can provide. Keep this file tiny. */
expect fun platformName(): String

expect fun createHttpEngine(): HttpClientEngine
