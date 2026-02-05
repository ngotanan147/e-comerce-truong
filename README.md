# EPIC 0 Monorepo Bootstrap

This repo is a pnpm-workspaces monorepo. The storefront remains at the repo root, while Commerce (Medusa) and CMS (Strapi) are reserved under `apps/`.

## Prerequisites

- Node.js (see `.nvmrc`)
- pnpm via Corepack
- Docker Desktop (for Postgres + Redis)

## Quick start

```bash
corepack enable
pnpm install
```

Copy the infra env template:

```bash
cp infra/.env.example infra/.env
```

PowerShell alternative:

```powershell
Copy-Item infra\.env.example infra\.env
```

Start Postgres + Redis:

```bash
pnpm db:up
```

Run the storefront:

```bash
pnpm dev
```

The storefront runs at `http://localhost:3000`.

## Scripts

- `pnpm dev` - storefront dev server
- `pnpm dev:all` - run dev scripts for all workspaces
- `pnpm db:up` / `pnpm db:down` / `pnpm db:reset` - manage local Postgres + Redis (`db:reset` removes volumes)
- `pnpm check` - lint + typecheck + build

## Workspaces

- `apps/commerce` - Medusa commerce backend (v2)
- `apps/cms` - Strapi CMS (v5)

## Commerce (Medusa)

Install dependencies at the repo root (once), then:

```bash
pnpm db:up
```

Create a local env file for Medusa:

```powershell
Copy-Item apps\commerce\.env.template apps\commerce\.env
```

Set `DATABASE_URL` (and CORS) in `apps/commerce/.env`, then run the initial DB setup:

```bash
cd apps/commerce
pnpm exec medusa db:setup
```

Start the Medusa server:

```bash
pnpm dev
```

Create an admin user (first time only):

```bash
pnpm exec medusa user -e admin@example.com -p "StrongPassword123!"
```

Admin UI: `http://localhost:9000` (default; confirm in startup logs).

## CMS (Strapi)

Install dependencies at the repo root (once), then start the CMS:

```bash
pnpm install
```

```bash
cd apps/cms
pnpm develop
```

Admin UI: `http://localhost:1337/admin`

For more details, see `docs/commerce.md`.
