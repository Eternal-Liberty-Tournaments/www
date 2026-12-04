# Setup & deployment

## Secrets: where they live

| Secret | Lives in | Used by |
|---|---|---|
| `FLY_API_TOKEN` | GitHub → repo Settings → Secrets and variables → Actions | the backend deploy workflow |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | GitHub → repo Settings → Secrets and variables → Actions | the website deploy workflow |
| `TOPDECK_API_KEY`, `TOPDECK_WEBHOOK_SECRET`, `DATABASE_URL`, `DATABASE_USER`, `DATABASE_PASSWORD`, `ADMIN_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Fly.io app secrets (`fly secrets set …`) | the backend at runtime |

Rules: never commit secrets (`.env` is gitignored), never paste them in chats or issues, rotate any secret that leaks.

## First deploy

### 0. Tools (once, on your computer)
- Install the Fly CLI: https://fly.io/docs/flyctl/install/ then `fly auth login`.

### 1. Database (Postgres, currently hosted on Supabase)
1. Create a project in **US East** (close to the backend's `iad` region). Save the database password somewhere safe.
2. **SQL Editor** → paste and run each file in `db/migrations/` in order (`0001_…`, `0002_…`). This creates the tables and the
   Eternal Liberty Philadelphia event (its tournaments are picked up from TopDeck by date).
3. **Connect** (top of the dashboard) → **Session pooler** → copy the host, port, database and user.
   Turn the host into a JDBC URL: `jdbc:postgresql://<host>:5432/postgres`.
   Use the session pooler, not the transaction pooler (JDBC prepared statements break on it).

### 2. Backend on Fly.io
From the repo root:
```bash
fly apps create elt-api        # pick another name if taken, then update `app` in fly.toml

fly secrets set --app elt-api --stage \
  TOPDECK_API_KEY='…' \
  DATABASE_URL='jdbc:postgresql://<pooler-host>:5432/postgres' \
  DATABASE_USER='postgres.<project-ref>' \
  DATABASE_PASSWORD='…' \
  ADMIN_TOKEN="$(openssl rand -hex 24)"

fly tokens create deploy --app elt-api   # copy the output
```
`TOPDECK_API_KEY` can be added later: without it the backend runs and shows the events defined in the database, just without tournaments. Add it any time with `fly secrets set --app elt-api TOPDECK_API_KEY='…'` (Fly restarts the app; no redeploy).

Add that token to GitHub as the repository secret `FLY_API_TOKEN`. Then either merge to `main`
(the **Deploy backend to Fly.io** workflow runs) or run the workflow manually from the Actions tab.

Check it: `https://elt-api.fly.dev/health` → `ok`, and `/events` → JSON with ELT's events.
Logs: `fly logs --app elt-api`.

### 3. TopDeck webhook (after step 2 works)
1. TopDeck developer portal → add endpoint `https://elt-api.fly.dev/webhooks/topdeck`.
   (Before the secret is set, the backend answers TopDeck's setup ping with 200 and refuses everything else.)
2. Copy the `whsec_…` secret → `fly secrets set --app elt-api TOPDECK_WEBHOOK_SECRET='whsec_…'`.
3. Send a ping from the portal; `fly logs` should show `ping … Ignored`.
4. Make sure the TopDeck account that owns the API key is staff on every ELT tournament (owner already is).

### 4. Custom domain for the API
The DNS part is done by whoever manages the IONOS domain: send them [`docs/dns-setup.md`](dns-setup.md).

```bash
fly certs add api.eternal-liberty.com --app elt-api
```
In IONOS → Domains & SSL → `eternal-liberty.com` → DNS → add the record Fly shows
(A `api` → `66.241.125.216`, AAAA `api` → `2a09:8280:1::23c:1348:0`; see `docs/dns-setup.md`). **Don't change MX or other existing records.**
`fly certs check api.eternal-liberty.com` until it's issued, then switch the TopDeck webhook URL to
`https://api.eternal-liberty.com/webhooks/topdeck`.

### 5. Website (Cloudflare Pages, static)
`.github/workflows/deploy-web.yml` builds `web/` and publishes `web/out` to the hosting project `elt-web`
(preview: https://elt-web.pages.dev). It runs on pushes to `web/**`, on demand, and every 3 hours so baked-in
event data stays fresh.

1. Cloudflare dashboard → **Manage account → Account API tokens → Create token → Custom token**, permission
   **Account · Cloudflare Pages · Edit**. Save it as GitHub secret `CLOUDFLARE_API_TOKEN`.
2. Copy the **Account ID** (Workers & Pages overview, right column) into GitHub secret `CLOUDFLARE_ACCOUNT_ID`.
3. Actions → **Deploy website** → **Run workflow**.

The backend's `WEB_ORIGINS` (in `fly.toml`) must list the site's address for live updates. Going live on
`www.eternal-liberty.com` later: add it as a custom domain on the Pages project, then a CNAME `www` →
`elt-web.pages.dev` in IONOS, and forward the bare domain to `www`.

### 6. Sign-in (Google)
Sign-in stays hidden until a provider is configured (`GET /auth/providers` returns `[]`).

1. Google Cloud Console → project `eternal-liberty` → **Google Auth Platform**: app name, support email, audience
   External, scopes `openid`, `email`, `profile`. Add testers while in Testing; **Publish app** when ready.
2. **Clients → Create client → Web application**, redirect URIs `https://elt-api.fly.dev/auth/google/callback` and
   `https://api.eternal-liberty.com/auth/google/callback`.
3. `fly secrets set --app elt-api GOOGLE_CLIENT_ID='…' GOOGLE_CLIENT_SECRET='…'`
4. Run `db/migrations/0003_accounts.sql`.
5. `PUBLIC_URL` in `fly.toml` must be the API address the redirect URIs use. Sign-in may only return to `WEB_ORIGINS`
   (and the apps' `eternalliberty:` scheme).

Make someone an admin after they've signed in once (SQL Editor):
```sql
insert into user_roles (user_id, role)
select user_id, 'admin' from user_identities where provider = 'google' and email = 'name@example.com';
```

How it works: the provider proves who the person is; we keep our own user (`users`) linked to the provider's permanent
id (`user_identities`), then issue our own session token (stored hashed in `sessions`). The site keeps it in
localStorage and sends `Authorization: Bearer …`. See `SignInUseCases`.

## Managing events
- **New event**: insert a row in `events` (slug, name, venue, city, start/end date, registration URL).
  Every ELT tournament on TopDeck whose start date falls in that window appears under it automatically.
- **Side event / hide a tournament**: insert into `tournament_settings` (`is_main_event = false` or `hidden = true`).
- **Guests, prizes, on-demand pods, hours**: edit `web/src/content/events.ts`.
- Tournaments outside any event window still show up, as single-tournament events.

## Apps
- Android: open in Android Studio, run `mobile/composeApp`. Add `google-services.json` for FCM (not committed).
- iOS: see `mobile/iosApp/README.md`.
- To test against a local server, change `ApiConfig()` in `mobile/composeApp/.../di/AppModules.kt` to `ApiConfig("http://10.0.2.2:8080")` (Android emulator).
