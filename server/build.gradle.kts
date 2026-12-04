plugins {
    alias(libs.plugins.kotlinJvm)
    alias(libs.plugins.kotlinSerialization)
    alias(libs.plugins.ktor)
    application
}

group = "com.eternalliberty"
version = "0.1.0"

kotlin { jvmToolchain(21) }

application {
    mainClass.set("com.eternalliberty.server.ApplicationKt")
}

ktor {
    fatJar { archiveFileName.set("server.jar") }
}

dependencies {
    implementation(projects.core.domain)    // entities, repository interfaces, use cases (shared with the apps)
    implementation(projects.core.contract)  // API wire format

    implementation(libs.ktor.server.core)
    implementation(libs.ktor.server.netty)
    implementation(libs.ktor.server.contentNegotiation)
    implementation(libs.ktor.server.sse)
    implementation(libs.ktor.server.cors)
    implementation(libs.ktor.server.callLogging)
    implementation(libs.ktor.server.statusPages)
    implementation(libs.ktor.serialization.json)

    implementation(libs.ktor.client.core)
    implementation(libs.ktor.client.cio)
    implementation(libs.ktor.client.contentNegotiation)

    implementation(libs.logback)
    implementation(libs.hikari)
    implementation(libs.postgresql)
    implementation(libs.firebase.admin)

    testImplementation(libs.kotlin.test)
    testImplementation(libs.kotlinx.coroutines.test)
    testImplementation(libs.ktor.server.testHost)
}
