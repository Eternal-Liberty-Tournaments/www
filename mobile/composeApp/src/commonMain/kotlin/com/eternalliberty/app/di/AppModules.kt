package com.eternalliberty.app.di

import com.eternalliberty.app.feature.eventdetail.EventDetailViewModel
import com.eternalliberty.app.feature.events.EventsViewModel
import com.eternalliberty.app.feature.hello.HelloViewModel
import com.eternalliberty.app.platform.createHttpEngine
import com.eternalliberty.app.platform.platformName
import com.eternalliberty.shared.data.remote.ApiConfig
import com.eternalliberty.shared.data.remote.createApiHttpClient
import com.eternalliberty.shared.data.repository.RemoteEventRepository
import com.eternalliberty.shared.data.repository.RemoteNoteRepository
import com.eternalliberty.shared.data.repository.RemoteTournamentRepository
import com.eternalliberty.shared.domain.repository.EventRepository
import com.eternalliberty.shared.domain.repository.NoteRepository
import com.eternalliberty.shared.domain.repository.TournamentRepository
import com.eternalliberty.shared.domain.usecase.GetEventDetailUseCase
import com.eternalliberty.shared.domain.usecase.GetUpcomingEventsUseCase
import com.eternalliberty.shared.domain.usecase.ObserveTournamentLiveUseCase
import kotlinx.datetime.TimeZone
import kotlinx.datetime.todayIn
import org.koin.core.module.dsl.viewModel
import org.koin.dsl.module
import kotlin.time.Clock
import kotlin.time.ExperimentalTime

/** Composition root. Each layer gets its own module so the wiring mirrors the architecture. */

val dataModule = module {
    single { ApiConfig() } // override for local dev, e.g. ApiConfig("http://10.0.2.2:8080")
    single { createApiHttpClient(createHttpEngine(), get()) }
    single<EventRepository> { RemoteEventRepository(get()) }
    single<TournamentRepository> { RemoteTournamentRepository(get()) }
    single<NoteRepository> { RemoteNoteRepository(get(), staffToken = { null }) } // staff login comes later
}

@OptIn(ExperimentalTime::class)
val domainModule = module {
    factory { GetUpcomingEventsUseCase(get(), today = { Clock.System.todayIn(TimeZone.currentSystemDefault()) }) }
    factory { GetEventDetailUseCase(get()) }
    factory { ObserveTournamentLiveUseCase(get()) }
}

val presentationModule = module {
    viewModel { HelloViewModel(greeting = "Hello from Eternal Liberty on ${platformName()}!") }
    viewModel { EventsViewModel(get()) }
    viewModel { (slug: String) -> EventDetailViewModel(slug, get(), get()) }
}

val appModules = listOf(dataModule, domainModule, presentationModule)
