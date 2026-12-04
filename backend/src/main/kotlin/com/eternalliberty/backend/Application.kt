package com.eternalliberty.backend

import com.eternalliberty.shared.contract.ContractJson
import com.eternalliberty.shared.domain.usecase.GetEventDetailUseCase
import com.eternalliberty.shared.domain.usecase.GetEventsUseCase
import com.eternalliberty.shared.domain.usecase.ObserveTournamentLiveUseCase
import com.eternalliberty.backend.adapter.google.GoogleIdentityProvider
import com.eternalliberty.backend.adapter.live.InMemoryLiveBroadcaster
import com.eternalliberty.backend.adapter.oidc.createOidcHttpClient
import com.eternalliberty.backend.adapter.persistence.PostgresAccountStore
import com.eternalliberty.backend.adapter.persistence.PostgresAuthStateStore
import com.eternalliberty.backend.adapter.persistence.PostgresDatabase
import com.eternalliberty.backend.adapter.persistence.PostgresEventDefinitionStore
import com.eternalliberty.backend.adapter.persistence.PostgresNoteRepository
import com.eternalliberty.backend.adapter.persistence.PostgresPlatformEventStore
import com.eternalliberty.backend.adapter.push.FcmPushNotifier
import com.eternalliberty.backend.adapter.push.LoggingPushNotifier
import com.eternalliberty.backend.adapter.topdeck.TopDeckSignatureVerifier
import com.eternalliberty.backend.adapter.topdeck.TopDeckTournamentCatalog
import com.eternalliberty.backend.adapter.topdeck.TopDeckTournamentRepository
import com.eternalliberty.backend.adapter.topdeck.createTopDeckHttpClient
import com.eternalliberty.backend.application.service.CatalogEventRepository
import com.eternalliberty.backend.application.service.NoTournamentCatalog
import com.eternalliberty.backend.adapter.topdeck.TopDeckWebhookMapper
import com.eternalliberty.backend.application.usecase.HandlePlatformEventUseCase
import com.eternalliberty.backend.application.usecase.PostNoteUseCase
import com.eternalliberty.backend.application.usecase.ProfileUseCases
import com.eternalliberty.backend.application.usecase.SignInUseCases
import com.eternalliberty.backend.application.port.IdentityProvider
import com.eternalliberty.backend.http.accountRoutes
import com.eternalliberty.backend.config.AppConfig
import com.eternalliberty.backend.http.apiRoutes
import com.eternalliberty.backend.http.liveRoutes
import com.eternalliberty.backend.http.topDeckWebhookRoutes
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.http.HttpStatusCode
import io.ktor.serialization.kotlinx.json.json
import io.ktor.server.application.Application
import io.ktor.server.application.ApplicationStopped
import io.ktor.server.application.install
import io.ktor.server.engine.embeddedServer
import io.ktor.server.netty.Netty
import io.ktor.server.plugins.calllogging.CallLogging
import io.ktor.server.plugins.contentnegotiation.ContentNegotiation
import io.ktor.server.plugins.cors.routing.CORS
import io.ktor.server.plugins.statuspages.StatusPages
import io.ktor.server.response.respondText
import io.ktor.server.routing.get
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel

/** Deep-link scheme the Android/iOS apps register to receive the sign-in result. */
private const val APP_RETURN_SCHEME = "eternalliberty:"

fun main() {
    val config = AppConfig.fromEnv()
    embeddedServer(Netty, port = config.port, host = "0.0.0.0") { module(config) }.start(wait = true)
}

fun Application.module(config: AppConfig) {
    val log = environment.log
    installPlugins(config)

    // --- Composition root: the only place that knows concrete implementations ---------------
    val db = PostgresDatabase(config)
    val broadcaster = InMemoryLiveBroadcaster()
    val push = config.pushCredentialsPath?.let(::FcmPushNotifier) ?: LoggingPushNotifier()

    val topDeck = createTopDeckHttpClient(config.topDeckApiKey)

    val events = CatalogEventRepository(
        catalog = config.topDeckApiKey?.let { TopDeckTournamentCatalog(topDeck, config.venueZone) }
            ?: NoTournamentCatalog.also { log.warn("TOPDECK_API_KEY not set: events are served without tournaments") },
        definitions = PostgresEventDefinitionStore(db),
    )
    val notes = PostgresNoteRepository(db)
    val tournaments = TopDeckTournamentRepository(topDeck, broadcaster)
    val platformEvents = PostgresPlatformEventStore(db)

    val oidcHttp = createOidcHttpClient()
    val identityProviders: List<IdentityProvider> = listOfNotNull(
        if (config.googleClientId != null && config.googleClientSecret != null) {
            GoogleIdentityProvider(oidcHttp, config.googleClientId, config.googleClientSecret)
        } else null.also { log.warn("GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET not set: Google sign-in is off") },
    )
    val accounts = PostgresAccountStore(db)
    val signIn = SignInUseCases(
        providers = identityProviders.associateBy { it.id },
        accounts = accounts,
        state = PostgresAuthStateStore(db),
        publicUrl = config.publicUrl,
        allowedReturnPrefixes = config.webOrigins + APP_RETURN_SCHEME,
    )

    val background = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    monitor.subscribe(ApplicationStopped) { background.cancel() }

    routing {
        get("/health") { call.respondText("ok") }
        apiRoutes(
            getEvents = GetEventsUseCase(events),
            getEventDetail = GetEventDetailUseCase(events),
            tournaments = tournaments,
            notes = notes,
            postNote = PostNoteUseCase(notes, broadcaster, push),
            adminToken = config.adminToken,
        )
        liveRoutes(ObserveTournamentLiveUseCase(tournaments))
        accountRoutes(signIn, ProfileUseCases(accounts))
        topDeckWebhookRoutes(
            verifier = config.topDeckWebhookSecret?.let(::TopDeckSignatureVerifier),
            mapper = TopDeckWebhookMapper(),
            handlePlatformEvent = HandlePlatformEventUseCase(platformEvents, broadcaster, push),
            background = background,
        )
    }
}

private fun Application.installPlugins(config: AppConfig) {
    install(ContentNegotiation) { json(ContractJson) }
    install(CallLogging)
    install(SSE)
    install(CORS) {
        config.webOrigins.forEach { origin ->
            val scheme = origin.substringBefore("://")
            val host = origin.substringAfter("://")
            allowHost(host, schemes = listOf(scheme))
            if (scheme == "https" && host.count { it == '.' } == 1) allowHost("www.$host", schemes = listOf("https"))
        }
        allowMethod(HttpMethod.Get)
        allowMethod(HttpMethod.Post)
        allowMethod(HttpMethod.Patch)
        allowMethod(HttpMethod.Delete)
        allowHeader(HttpHeaders.ContentType)
        allowHeader(HttpHeaders.Authorization)
    }
    install(StatusPages) {
        exception<Throwable> { call, cause ->
            call.application.environment.log.error("Unhandled error", cause)
            call.respondText("Internal error", status = HttpStatusCode.InternalServerError)
        }
    }
}
