// Innermost layer: business entities, rules and use cases. Depends on nothing but the Kotlin stdlib,
// coroutines (Flow) and kotlinx-datetime. No Ktor, no serialization, no UI, no database.
plugins {
    alias(libs.plugins.kotlinMultiplatform)
}

kotlin {
    jvmToolchain(21)
    jvm()              // consumed by :backend and by Android (Android can depend on JVM-target KMP modules)
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        commonMain.dependencies {
            api(libs.kotlinx.coroutines.core)
            api(libs.kotlinx.datetime)
        }
        commonTest.dependencies {
            implementation(libs.kotlin.test)
            implementation(libs.kotlinx.coroutines.test)
        }
    }
}
