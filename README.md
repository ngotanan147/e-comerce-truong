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

- `apps/commerce` - placeholder for the Medusa backend
- `apps/cms` - placeholder for the Strapi CMS

## Scaffolding later

When you are ready to add Medusa/Strapi:

1. Scaffold each app into its target folder with the official CLI.
2. Replace the placeholder `package.json`/`README.md` and update the `.env.example` files.
3. Wire the apps to `infra/.env` values (Postgres + Redis).
