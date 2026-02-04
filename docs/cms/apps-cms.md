# CMS (apps/cms)

## Overview
- `apps/cms` is a Strapi v5 application that provides the headless CMS for the repo.
- It is a separate workspace package in the pnpm monorepo.
- Entry point: `apps/cms/src/index.ts`.

## Requirements
- Node: `>=20.0.0 <=24.x.x` (see `apps/cms/package.json`).
- Package manager: pnpm (workspace root).

## Running the CMS
From the repo root:
```
pnpm --filter cms dev
```

Other useful scripts:
```
pnpm --filter cms start
pnpm --filter cms build
pnpm --filter cms console
pnpm --filter cms upgrade
pnpm --filter cms upgrade:dry
```

To run all workspace dev servers (storefront + CMS):
```
pnpm dev:all
```

## Environment
Base env template: `apps/cms/.env.example`.

Core variables used by Strapi:
- `HOST`
- `PORT`
- `APP_KEYS`
- `API_TOKEN_SALT`
- `ADMIN_JWT_SECRET`
- `TRANSFER_TOKEN_SALT`
- `JWT_SECRET`
- `ENCRYPTION_KEY`

## Database
Default database is SQLite:
- File location: `apps/cms/.tmp/data.db`.

To switch databases, set `DATABASE_CLIENT` and the related variables in `apps/cms/.env`.
The config supports `sqlite`, `postgres`, and `mysql` (see `apps/cms/config/database.ts`).

## API Defaults
REST API defaults (see `apps/cms/config/api.ts`):
- `defaultLimit: 25`
- `maxLimit: 100`
- `withCount: true`

## Admin UI
- Admin app stubs live under `apps/cms/src/admin/`.
- Example files are provided for customizing the admin build.

## Types
Generated types are stored in `apps/cms/types/generated/`.

## References
- Repo overview: `docs/ai-context.md`.
- Current repo layout: `docs/repo-tree.txt`.
