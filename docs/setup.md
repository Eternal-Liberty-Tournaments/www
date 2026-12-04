# Setup & deployment

## 0. Before the first build
The Gradle wrapper (Gradle 8.14.3) is included. Open the project in Android Studio, let it sync, and bump
versions in `gradle/libs.versions.toml` to the latest stable releases (Android Studio highlights outdated ones).
In `web/`, run `npm install` once to create `package-lock.json` and commit it.

## 1. Database — Postgres (currently hosted on Supabase)
The code only needs a Postgres connection string, so any host works.
1. Create a Postgres database in **US East** (close to the backend's `iad` region).
2. Run `db/migrations/0001_init.sql` (creates tables + seeds Philadelphia 2027).
3. Copy the JDBC connection string, user and password. If the host offers pooling, use **session** mode,
   not transaction mode: JDBC prepared statements break on it.
   (Supabase: Project Settings → Database → Session pooler.)

## 2. Backend — Fly.io
```bash
fly auth login
fly launch --no-deploy            # keep the existing fly.toml when asked
fly secrets set \
  TOPDECK_API_KEY=... \
  TOPDECK_WEBHOOK_SECRET=whsec_... \
  DATABASE_URL=jdbc:postgresql://your-db-host:5432/postgres \
  DATABASE_USER=postgres \
  DATABASE_PASSWORD=... \
  ADMIN_TOKEN=$(openssl rand -hex 24)
./gradlew :backend:buildFatJar && fly deploy
fly certs add api.eternal-liberty.com
```
Push: `fly secrets set PUSH_CREDENTIALS_PATH=/app/push-credentials.json` and mount or bake the service
account file securely (simplest: store the JSON in a secret and write it to disk at startup — TODO).

GitHub auto-deploy: create a token with `fly tokens create deploy`, add it as the `FLY_API_TOKEN`
repository secret. Pushes to `main` that touch `backend/`, `shared/domain/` or `shared/contract/` then deploy automatically.

## 3. TopDeck.gg
1. Get an API key at https://topdeck.gg/developers.
2. Developer portal → add webhook endpoint `https://api.eternal-liberty.com/webhooks/topdeck`, copy the `whsec_…` secret.
3. Send a **ping** from the portal and check `fly logs` for "ping received" (this confirms signature handling).
4. Make sure the TopDeck account that owns the key is staff (owner, or viewer) on every ELT tournament.
5. Log a few real deliveries and adjust field names in `WebhookRoutes.kt` (`data.round`, `data.table`, …).

## 4. Website — Cloudflare Pages
1. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the GitHub repo.
2. Build settings: **root directory** `web`, build command `npm run build`, output directory `out`.
3. Environment variable: `NEXT_PUBLIC_API_URL=https://api.eternal-liberty.com`.
4. Custom domain: `eternal-liberty.com` and `www`.
5. Optional: create a **deploy hook** and call it from Ktor when event details change, so static pages rebuild.

## 5. DNS — IONOS
- `eternal-liberty.com` / `www` → Cloudflare Pages (CNAME / records shown in the Cloudflare dashboard)
- `api` → Fly.io (records shown by `fly certs add`)
- **Leave MX records alone** so email keeps working.

## 6. Apps
- Android: open in Android Studio, run `mobile/composeApp`. Add `google-services.json` for FCM (not committed).
- iOS: see `mobile/iosApp/README.md`.
- To test against a local server, change `ApiConfig()` in `mobile/composeApp/.../di/AppModules.kt` to `ApiConfig("http://10.0.2.2:8080")` (Android emulator).
