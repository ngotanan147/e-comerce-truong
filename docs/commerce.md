# Commerce (Medusa)

## Overview
Medusa is scaffolded in `apps/commerce` and runs as the commerce backend for this monorepo.

## Prerequisites
- Node.js `22.12.0` (see `.nvmrc`).
- pnpm (see root `package.json`).
- Docker Desktop for local Postgres + Redis (`infra/docker-compose.yml`).

## Local Setup
Start local infra:

```bash
pnpm db:up
```

Create a local env file:

```powershell
Copy-Item apps\commerce\.env.template apps\commerce\.env
```

Set `DATABASE_URL` (match `infra/.env`, default Postgres port is `5433`):

```
DATABASE_URL=postgres://postgres:postgres@localhost:5433/medusa
```

Run migrations and link sync:

```bash
cd apps/commerce
pnpm exec medusa db:setup
```

Seed local commerce data (regions, shipping, products, API key):

```bash
pnpm seed
```

Enforce Vietnam-only data (`vnd`, single region retained, variant prices normalized):

```bash
pnpm vietnam:enforce
```

Start the server:

```bash
pnpm dev
```

Create an admin user (first time):

```bash
pnpm exec medusa user -e admin@example.com -p "StrongPassword123!"
```

Admin UI (default): `http://localhost:9000` (confirm in startup logs).

## Admin Language (Vietnamese Default)
- Admin UI already includes built-in Vietnamese translations in Medusa `2.13.1`.
- This repo seeds the admin language key `lng=vi` on first load (when no prior language preference exists) in `apps/commerce/src/admin/i18n/index.ts`.
- If a user already picked a language, their existing `lng` cookie/localStorage value is preserved.
- To override manually in Admin: `Profile -> Edit Profile -> Language`.

## Environment Variables (apps/commerce/.env)
- `DATABASE_URL` (required).
- `STORE_CORS` (add `http://localhost:3000` for the storefront).
- `ADMIN_CORS` (default includes `http://localhost:9000`).
- `AUTH_CORS` (add `http://localhost:3000` if storefront needs auth).
- `REDIS_URL` (optional; without it Medusa uses a fake Redis instance).
- `JWT_SECRET` and `COOKIE_SECRET` (required for auth/session).
- `DB_NAME` (written by `medusa db:setup`).
- `NOTIFICATION_PROVIDER` (`local` or `sendgrid`; defaults to `local` in template).
- `STORE_PASSWORD_RESET_URL` (fallback absolute URL for reset emails, e.g. `http://localhost:3000/auth/reset-password`).
- `SENDGRID_API_KEY` / `SENDGRID_FROM` (required when using SendGrid).

## Product Images / File Storage
Medusa's File Module is configured via `FILE_STORAGE_PROVIDER`. When unset, Medusa uses its default module configuration.

### Local (dev)
- `FILE_STORAGE_PROVIDER=local`
- `LOCAL_FILE_URL=http://localhost:9000/static` (base URL used by the local file provider)
- `LOCAL_FILE_UPLOAD_DIR` / `LOCAL_FILE_PRIVATE_UPLOAD_DIR` (optional overrides)

Local files are written under `apps/commerce/static` (Medusa runs with `apps/commerce` as the working directory). The local provider builds URLs off `LOCAL_FILE_URL`, so make sure it includes `/static`.

### S3-compatible (prod stub)
- `FILE_STORAGE_PROVIDER=s3`
- `S3_BUCKET` (required)
- `S3_REGION` (required)
- `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` (required for access-key auth)
- `S3_ENDPOINT` (optional, required for MinIO/DO Spaces)
- `S3_BASE_URL` (required, public base URL or CDN for uploaded files)

If you need private assets or signed URLs, additional backend logic is required (not present in this repo).

## Password Reset Emails
- The reset-password API emits `auth.password_reset`. This repo includes a subscriber that sends an email notification for that event.
- In local dev, `NOTIFICATION_PROVIDER=local` logs send attempts instead of delivering real email.
- For real delivery, set `NOTIFICATION_PROVIDER=sendgrid` and configure:
  - `SENDGRID_API_KEY`
  - `SENDGRID_FROM`
- The storefront passes `metadata.reset_url`; backend also supports `STORE_PASSWORD_RESET_URL` as fallback and always appends the reset `token` query parameter.

### Storefront image allowlist (Next.js)
The storefront uses `next/image`. Remote images must be allowlisted in `next.config.ts`.
- Local dev is pre-allowlisted for `http://localhost:9000/static/**` and `http://127.0.0.1:9000/static/**`.
- For S3/CDN, set `NEXT_PUBLIC_IMAGE_HOST` (hostname only), `NEXT_PUBLIC_IMAGE_PROTOCOL` (defaults to `https`), and `NEXT_PUBLIC_IMAGE_PORT` (optional).

### CORS/CSP notes
- There is no CSP or custom headers configured in this repo.
- Ensure your bucket/CDN allows `GET` from storefront and admin origins.

## Storefront Integration
The storefront runs at `http://localhost:3000`. Add that origin to `STORE_CORS` and `AUTH_CORS` in `apps/commerce/.env` so the storefront can call the Commerce API.

### Store API publishable key
Medusa Store API routes require `x-publishable-api-key`.

Set a storefront env var in the repo root (for example in `.env.local`):

```
NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY=<your_publishable_api_key>
```

Compatibility fallback env names supported by the storefront fetch helper:
- `COMMERCE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
- `MEDUSA_PUBLISHABLE_KEY`

### Optional fixed sales channel for inventory-aware product queries
When product fields include `+variants.inventory_quantity`, Medusa may require a single sales-channel context.

Set this in storefront env (for example `.env.local`) to force a stable sales channel:

```
NEXT_PUBLIC_COMMERCE_SALES_CHANNEL_ID=<your_sales_channel_id>
```

Compatibility fallback env name:
- `COMMERCE_SALES_CHANNEL_ID`

If not set, the storefront attempts to auto-resolve a single sales channel from store products.

### Homepage product fetching (SSR vs Network tab)
The storefront homepage product grid is rendered server-side (SSR) using `src/lib/commerce/server.ts`. That means the `/store/products` request runs on the Next.js server process and typically **won't appear in the browser DevTools Network tab**.

To debug product visibility:
- Check the terminal output of `pnpm dev` (storefront) for any commerce fetch errors.
- Or call the Store API directly with curl to confirm product `count` under the configured `region_id`.

If you set `NEXT_PUBLIC_COMMERCE_SALES_CHANNEL_ID` and see an error like `Requested sales channel is not part of the publishable key`, either:
- remove `NEXT_PUBLIC_COMMERCE_SALES_CHANNEL_ID` (recommended unless you need it), or
- link your publishable key to that sales channel in Medusa Admin (API Keys / Publishable Keys).

### Fixed storefront region (Vietnam-only mode)
Storefront product fetches request calculated prices, so they always need a `region_id`.

In Vietnam-only mode, region ID is mandatory and runtime throws if it is missing.

Set this in `.env.local` (storefront) and backend env:

```
NEXT_PUBLIC_COMMERCE_REGION_ID=<your_vietnam_region_id>
COMMERCE_REGION_ID=<your_vietnam_region_id>
```

## Storefront CMS Integration
The storefront homepage can render without CMS content. When the CMS is unavailable, the homepage shows a safe fallback state and logs a warning.

CMS environment variables (storefront):
- `CMS_BASE_URL`: Base origin for Strapi (default `http://localhost:1337`). The storefront appends `/api`. If you see `ECONNREFUSED ::1:1337`, set this to `http://127.0.0.1:1337`.
- `NEXT_PUBLIC_CMS_URL`: Public fallback for the base origin when `CMS_BASE_URL` is not set.
- `CMS_API_TOKEN`: Optional bearer token for authenticated CMS requests.

Running the CMS locally:
- `pnpm --filter cms dev`
- `pnpm dev:all` (runs storefront + CMS together)

## Store API Contract
See `docs/commerce/store-api-contract.md` for the Medusa Store API product/variant contract (endpoints, fields, and variant selection notes). The contract is based on official Medusa v2 docs because the repo does not include Store API behavior.

## Troubleshooting
- If you see `relation "...\" does not exist`, run `pnpm exec medusa db:setup` (or `db:migrate` + `db:sync-links`).
- If you see `redisUrl not found`, set `REDIS_URL=redis://localhost:6379` and ensure Redis is running.
- If storefront mock `Success` checkout shows `No shipping options are available for this cart...`, run `pnpm seed` then `pnpm vietnam:enforce` from `apps/commerce`. If local data is heavily stale, run `pnpm db:reset`, then `pnpm db:up`, then `pnpm exec medusa db:setup`, then `pnpm seed`, then `pnpm vietnam:enforce`.
