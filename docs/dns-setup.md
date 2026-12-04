# Setting up api.eternal-liberty.com (for the person managing the IONOS domain)

Adds one subdomain, `api`, pointing to the backend on Fly.io. The current website and email are not affected.
Values come from `fly certs add api.eternal-liberty.com --app elt-api` (Fly's recommended A/AAAA setup;
no `_acme-challenge` record is needed with it).

## Records

| # | Type | Host name | Points to / Value | TTL |
|---|---|---|---|---|
| 1 | A | `api` | `66.241.125.216` | 1 hour |
| 2 | AAAA | `api` | `2a09:8280:1::23c:1348:0` | 1 hour |

## Steps
1. IONOS → **Menu → Domains & SSL** → **eternal-liberty.com** → **DNS** tab.
2. If a record with host name `api` already exists, stop and tell the developer.
3. **Add record** → **A** → Host name `api` (not the full name) → Points to `66.241.125.216` → **Save**.
4. **Add record** → **AAAA** → Host name `api` → Points to `2a09:8280:1::23c:1348:0` → **Save**.
5. **Don't change or delete existing records** (MX = email, `@`/`www` = current website, TXT = verification).
   If the domain uses non-IONOS name servers, add the records there instead.

## Check
- https://dnschecker.org → `api.eternal-liberty.com`, type A → shows `66.241.125.216`.
- https://api.eternal-liberty.com/health → `ok` (a certificate warning in the first minutes is normal).
- Tell the developer; they confirm with `fly certs check api.eternal-liberty.com --app elt-api`.

## Undo
Delete the two `api` records (A and AAAA) in the same DNS tab.
