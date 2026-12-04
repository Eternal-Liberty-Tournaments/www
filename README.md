# Eternal Liberty

Monorepo for the Eternal Liberty Tournaments website, companion apps and backend.
Built with Clean Architecture: see [`docs/architecture.md`](docs/architecture.md) and [`CLAUDE.md`](CLAUDE.md).

| Folder | What | Stack | Deploys to |
|---|---|---|---|
| `web/` | Public website (static export + live widgets) | Next.js | Cloudflare Pages |
| `db/` | Schema (SQL migrations) | Postgres | Any Postgres host |
| `backend/` | Tournament webhooks, REST API, live updates, push | Ktor | Fly.io |
| `mobile/composeApp/` | Android + iOS app (ViewModels, screens, DI, navigation) | Compose Multiplatform | Play Store / App Store |
| `mobile/iosApp/` | Xcode wrapper for the iOS app | Swift | App Store |
| `shared/domain/` | Entities, repository interfaces, use cases (no frameworks) | Kotlin Multiplatform | used by backend + mobile |
| `shared/contract/` | API wire format shared by backend and clients | KMP + kotlinx-serialization | used by backend + mobile |
| `shared/data/` | Client repositories over our REST API + live updates (SSE) | KMP + Ktor client | used by mobile |
| `docs/` | Architecture and setup notes | — | — |

```
TopDeck ──webhooks──► backend (Ktor) ◄──► Postgres (db/)
                        │   ▲
           SSE + REST   │   │ REST
                        ▼   │
          web (Next.js)       mobile (Android / iOS)
                 └── all use the same domain rules (shared/domain, mirrored in web/src/domain)
```

## Getting started

### Requirements
- JDK 21
- Android Studio (with the Kotlin Multiplatform plugin)
- Xcode (for iOS, macOS only)
- Node.js 22+ (for `web/`)

### First-time setup
```bash
cp .env.example .env              # backend secrets (never commit .env)
cp web/.env.example web/.env.local
```
Then open the project in Android Studio and bump versions in `gradle/libs.versions.toml` to the latest stable releases.

### Run things locally
```bash
./gradlew :backend:run                 # backend on http://localhost:8080
./gradlew :mobile:composeApp:installDebug    # Android app (opens on a Hello screen)
cd web && npm install && npm run dev  # website on http://localhost:3000 — try /hello first
```

Both hello-world screens work without the backend:
- **App:** the Hello screen (`mobile/composeApp/.../feature/hello`) shows a platform greeting and a tap counter.
  "Show events" then calls the backend.
- **Website:** http://localhost:3000/hello shows a build-time timestamp and a tap counter driven by a view-model hook.

### Tests
```bash
./gradlew :shared:domain:jvmTest :shared:contract:jvmTest :shared:data:jvmTest :backend:test :mobile:composeApp:testDebugUnitTest
cd web && npm test && npm run typecheck
```

See [`docs/setup.md`](docs/setup.md) for deploying the backend, website and database.

## Credits
Event data provided by [TopDeck.gg](https://topdeck.gg). Their API terms require a visible credit and link on every surface that shows TopDeck data.

Eternal Liberty Tournaments is not affiliated with Wizards of the Coast. Magic: The Gathering is a trademark of Wizards of the Coast LLC.
