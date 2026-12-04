# Architecture

Clean Architecture everywhere: **dependencies point inward**. Inner layers never import outer ones.

```
            ┌──────────────────────────────────────────────┐
            │  Presentation / HTTP  (Compose, Next.js, Ktor routes)
            │   ┌──────────────────────────────────────┐   │
            │   │  Data / Adapters  (HTTP, SSE, Postgres, TopDeck, FCM)
            │   │   ┌──────────────────────────────┐   │   │
            │   │   │  Domain (entities, ports,    │   │   │
            │   │   │  use cases) — no frameworks  │   │   │
            │   │   └──────────────────────────────┘   │   │
            │   └──────────────────────────────────────┘   │
            └──────────────────────────────────────────────┘
```

## Modules

| Module | Layer | May depend on |
|---|---|---|
| `shared/domain` | Domain: entities, `Outcome`/`DomainError`, repository interfaces, use cases | Kotlin stdlib, coroutines, kotlinx-datetime |
| `shared/contract` | API wire format: `@Serializable` DTOs + domain↔DTO mappers | `shared/domain`, kotlinx-serialization |
| `shared/data` | Client data: repositories over our REST API + SSE | `shared/domain`, `shared/contract`, Ktor client |
| `mobile/composeApp` | Presentation (Android + iOS) and DI | `shared/domain`, `shared/data` |
| `backend` | HTTP → application (use cases) → ports → adapters | `shared/domain`, `shared/contract` |
| `web` | Next.js: `domain/` → `data/` → `features/` + `app/` routes | (TypeScript mirror of the above) |

Repository interfaces live in `shared/domain` and are implemented **twice**: over HTTP in `shared/data`
(apps) and over Postgres/TopDeck in `backend/adapter` (backend). Same contract, different infrastructure.

### Vendor isolation
Third-party products appear only in adapters, behind an interface:

| Vendor | Interface (port) | Adapter |
|---|---|---|
| TopDeck (tournament platform) | `TournamentRepository`, `IncomingPlatformEvent` | `backend/adapter/topdeck/` |
| Postgres host | `EventRepository`, `NoteRepository`, `PlatformEventStore` | `backend/adapter/persistence/` |
| Firebase Cloud Messaging | `PushNotifier` | `backend/adapter/push/` |
| Hosting (Fly.io, Cloudflare) | — config files only (`fly.toml`, Pages settings) | — |

Swapping a vendor = writing one new adapter and changing the composition root (`Application.kt`,
`AppModules.kt`, `app-container.ts`). Nothing else changes.

## Presentation conventions (mobile)

Every screen = **ViewModel + sealed UiState + sealed Effect + Route + Screen**.

```kotlin
sealed interface EventsUiState {                 // 1. single source of truth
    data object Loading : EventsUiState
    data class Content(val events: List<EventItem>) : EventsUiState
    data object Empty : EventsUiState
    data class Error(val message: String) : EventsUiState
}

sealed interface EventsEffect {                  // one-off events, never replayed on rotation
    data class NavigateToEventDetail(val slug: String) : EventsEffect
}

class EventsViewModel(...) : StateViewModel<EventsUiState, EventsEffect>(EventsUiState.Loading) {
    fun onRetryPress() { ... }                   // 2. every public method is an action
    fun onEventPress(slug: String) { ... }
    fun onLiveUpdateReceived(update: LiveUpdate) // system actions too
}
```

Rules:
1. **One `StateFlow<UiState>` per screen**, a sealed interface. The Screen renders it with an exhaustive `when`. No extra flows of partial state.
2. **Public ViewModel methods are actions, named after what happened**:
   - user: `onXPress`, `onXChange`, `onBackPress`, `onRetryPress`, `onRefreshPull`, `onSubmitPress`
   - system: `onXReceived`, `onScreenOpen`, `onTimerTick`
   - never commands like `loadData()`, `setX()`, or getters.
3. **Navigation, opening links, snackbars → `Effect`**, collected once in the Route.
4. **Route vs Screen**: `XRoute` wires the ViewModel and effects; `XScreen(state, onXPress…)` is stateless and previewable.
5. **UI models** (`EventItem`, `TournamentItem`) are pre-formatted for display. Domain models never reach composables.
6. **Tests call the same action methods the UI calls**, then assert on `state` / `effects` (fakes for repositories, Turbine for flows).

## Presentation conventions (web)

The web follows standard Next.js App Router patterns, plus the same ideas:

- **Server components** (default) fetch data at build time by calling **use cases** from `app-container.ts`. No view model needed: they're pure functions of data.
- **Client components** that hold state use a **view-model hook**, the React equivalent of a ViewModel:
  - `xxx-reducer.ts`: ONE state as a discriminated union (TypeScript's sealed class) + a pure reducer whose actions are named after what happened (`liveUpdateReceived`, `retryPressed`). No React, unit-tested directly.
  - `xxx-view-model.ts`: `useXxxViewModel()` returns `{ state, actions }`; actions follow the same naming as mobile (`onRetryPress`, `onLiveUpdateReceived`).
  - `Xxx.tsx`: renders `state` with an exhaustive `switch`, wires `actions` to events. No logic.
- `app/` routes stay thin: call a use case, pass results to `features/` components.

## Error handling
Repositories never throw to callers: they return `Outcome<T>` (`Success` / `Failure(DomainError)`).
Infrastructure exceptions are mapped to `DomainError` in the data layer; ViewModels map `DomainError`
to user-facing messages; Ktor routes map it to HTTP status codes in one place (`respondOutcome`).
