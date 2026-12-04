package com.eternalliberty.app.platform

import android.os.Build
import io.ktor.client.engine.HttpClientEngine
import io.ktor.client.engine.okhttp.OkHttp

actual fun platformName(): String = "Android ${Build.VERSION.RELEASE}"

actual fun createHttpEngine(): HttpClientEngine = OkHttp.create()
