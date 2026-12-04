package com.eternalliberty.app.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.toRoute
import com.eternalliberty.app.feature.eventdetail.EventDetailRoute
import com.eternalliberty.app.feature.events.EventsRoute
import com.eternalliberty.app.feature.hello.HelloRoute
import kotlinx.serialization.Serializable

/** Type-safe destinations: arguments are compile-checked, no string routes. */
sealed interface Destination {
    @Serializable data object Hello : Destination
    @Serializable data object Events : Destination
    @Serializable data class EventDetail(val slug: String) : Destination
}

@Composable
fun AppNavHost(modifier: Modifier = Modifier) {
    val navController = rememberNavController()

    NavHost(navController, startDestination = Destination.Hello, modifier = modifier) {
        composable<Destination.Hello> {
            HelloRoute(onNavigateToEvents = { navController.navigate(Destination.Events) })
        }
        composable<Destination.Events> {
            EventsRoute(
                onNavigateToEventDetail = { slug -> navController.navigate(Destination.EventDetail(slug)) },
                onNavigateBack = { navController.popBackStack() },
            )
        }
        composable<Destination.EventDetail> { entry ->
            EventDetailRoute(
                slug = entry.toRoute<Destination.EventDetail>().slug,
                onNavigateBack = { navController.popBackStack() },
            )
        }
    }
}
