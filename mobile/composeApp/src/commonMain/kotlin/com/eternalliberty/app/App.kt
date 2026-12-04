package com.eternalliberty.app

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import com.eternalliberty.app.di.appModules
import com.eternalliberty.app.navigation.AppNavHost
import com.eternalliberty.app.ui.theme.EltTheme
import org.koin.compose.KoinApplication

/** Shared entry point for Android (MainActivity) and iOS (MainViewController). */
@Composable
fun App() {
    KoinApplication(application = { modules(appModules) }) {
        EltTheme {
            Scaffold { padding ->
                AppNavHost(Modifier.padding(padding))
            }
        }
    }
}
