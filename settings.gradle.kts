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

// Shared core (pure Kotlin Multiplatform: JVM + iOS). See docs/architecture.md for the dependency rules.
include(":core:domain")    // entities, errors, repository interfaces, use cases — no frameworks
include(":core:contract")  // API wire format (@Serializable DTOs) shared by server and clients
include(":core:data")      // client-side repository implementations over HTTP + SSE

// Apps
include(":composeApp")     // Android + iOS UI (presentation layer)
include(":server")         // Ktor backend
