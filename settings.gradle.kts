rootProject.name = "eternal-liberty"

enableFeaturePreview("TYPESAFE_PROJECT_ACCESSORS")

pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

// shared/: pure Kotlin Multiplatform (JVM + iOS), used by backend/ and mobile/. See docs/architecture.md.
include(":shared:domain")      // entities, errors, repository interfaces, use cases — no frameworks
include(":shared:contract")    // API wire format (@Serializable DTOs) used by backend and clients
include(":shared:data")        // client-side repository implementations over HTTP + SSE

// backend/: Ktor server
include(":backend")

// mobile/: Android + iOS app (presentation layer). The Xcode wrapper lives in mobile/iosApp.
include(":mobile:composeApp")
