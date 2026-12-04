# Eternal Liberty — engineering conventions

Read `docs/architecture.md` before changing code. Short version:

## Architecture
- Clean Architecture: dependencies point inward. `shared/domain` has no frameworks (no Ktor, serialization, UI, SQL).
- Repository interfaces + use cases live in `shared/domain`; implementations live in `shared/data` (apps) and `backend/adapter/*` (backend).
- Third-party products (TopDeck, Firebase, Postgres host, Fly.io, Cloudflare) appear only inside adapters or config files, never in domain/presentation names. Don't name folders, tables, env vars or classes after vendors unless the code is that vendor's adapter.
- Wire format changes go in `shared/contract` (Kotlin) AND `web/src/data/contract.ts`; keep `LiveUpdateDtoTest` passing.
- Repositories return `Outcome<T>`; never throw across layers.

## Mobile presentation (mobile/composeApp)
- One sealed `UiState` per screen as the single source of truth; one sealed `Effect` for navigation/links/snackbars.
- Extend `StateViewModel<State, Effect>`. Public methods are actions named after what happened:
  `onXPress`, `onBackPress`, `onRetryPress`, `onRefreshPull`, `onSubmitPress`, `onXReceived`. No `loadX()`/`setX()`.
- `XRoute` (wiring) + stateless `XScreen(state, callbacks)`. Pre-formatted UI models, never domain models in composables.
- Every ViewModel gets tests in `mobile/composeApp/src/commonTest` that call the same action methods.

## Web (Next.js, App Router, static export)
- Server components call use cases from `src/app-container.ts`.
- Stateful client features: `x-reducer.ts` (discriminated-union state + pure reducer, unit-tested) + `x-view-model.ts` (`useXViewModel` returning `{ state, actions }` with `onX…` names) + `X.tsx` (render only).

## Before committing
- `./gradlew :shared:domain:jvmTest :shared:contract:jvmTest :shared:data:jvmTest :backend:test :mobile:composeApp:testDebugUnitTest`
- `cd web && npm test && npm run typecheck`
- Work on a branch and open a PR; don't push to `main` directly.
