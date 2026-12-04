# Setting up api.eternal-liberty.com (for the person managing the IONOS domain)

Adds one subdomain, `api`, pointing to the backend on Fly.io. The current website and email are not affected.
**Wait for the developer's go-ahead**: the values only work once the backend is live (and the developer
has run `fly certs add api.eternal-liberty.com`, which may produce a second verification record).

## Records

| # | Type | Host name | Points to / Value | TTL |
|---|---|---|---|---|
| 1 | CNAME | `api` | `eternal-liberty-api.fly.dev` | 1 hour |
| 2 (only if sent) | CNAME | `_acme-challenge.api` | value from the developer (ends in `.flydns.net`) | 1 hour |

## Steps
1. IONOS → **Menu → Domains & SSL** → **eternal-liberty.com** → **DNS** tab.
2. If a record with host name `api` already exists, stop and tell the developer.
3. **Add record** → **CNAME** → Host name `api` (not the full name) → Points to `eternal-liberty-api.fly.dev`
   (no `https://`, no trailing slash) → **Save**.
4. Repeat for record 2 if the developer sent one.
5. **Don't change or delete existing records** (MX = email, `@`/`www` = current website, TXT = verification).
   If the domain uses non-IONOS name servers, add the records there instead.

## Check
- https://dnschecker.org → `api.eternal-liberty.com`, type CNAME → shows `eternal-liberty-api.fly.dev`.
- https://api.eternal-liberty.com/health → `ok` (a certificate warning in the first minutes is normal).
- Tell the developer; they confirm with `fly certs check api.eternal-liberty.com`.

## Undo
Delete the `api` (and `_acme-challenge.api`) CNAME records in the same DNS tab.
