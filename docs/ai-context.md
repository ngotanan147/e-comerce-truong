# Repo Context (ChatGPT Web)

## Overview
- Repo type: pnpm workspace monorepo; storefront lives at repo root, Medusa commerce backend under apps/commerce, Strapi CMS under apps/cms.
- UI framework: Next.js App Router (src/app/).
- Language: TypeScript + React (tsconfig.json, package.json).
- Styling: Tailwind CSS v4 via PostCSS import (src/app/globals.css, postcss.config.mjs).

## Repo layout (top-level)
- apps/ (Medusa commerce backend + Strapi CMS).
- .config/ (local CLI configs; includes Medusa CLI config if generated).
- infra/ (local Postgres + Redis docker-compose and init SQL).
- public/ (static assets for Next.js).
- src/ (Next.js App Router source).
- docs/ (repository documentation).
- skills/ (local skill definitions for Codex).
- bundle.bat (bundling helper script).
- zip-exclude.txt (bundle exclude list).

## Stack & tooling
### Runtime / package manager
- Node version file: 22.12.0 (.nvmrc).
- Node engines: >=22.12.0 <23 (package.json).
- CMS engines: node >=20.0.0 <=24.x.x (apps/cms/package.json).
- Package manager: pnpm@9.0.0 (package.json).
- Workspace config: pnpm-workspace.yaml (packages: apps/*).
- pnpm hook: .pnpmfile.cjs (adds Windows esbuild platform dependency).

### Frameworks / libraries
- next@16.1.6 (package.json).
- react@19.2.3 + react-dom@19.2.3 (package.json).
- Medusa backend: @medusajs/* 2.13.1 (apps/commerce/package.json).
- Strapi CMS: @strapi/strapi@5.34.0 (apps/cms/package.json).
- Strapi plugins: @strapi/plugin-users-permissions and @strapi/plugin-cloud (apps/cms/package.json).
- CMS UI libs: react@^18, react-dom@^18, react-router-dom, styled-components (apps/cms/package.json).
- Commerce admin UI libs: react@^18, react-dom@^18 (apps/commerce/package.json).

### Tooling / build
- TypeScript 5.9.3 (package.json).
- ESLint 9.39.2 + eslint-config-next (package.json, eslint.config.mjs).
- Tailwind CSS 4.1.18 + @tailwindcss/postcss (package.json, postcss.config.mjs).
- React Compiler: enabled (reactCompiler: true in next.config.ts).
- Strapi scripts: develop/start/build/upgrade (apps/cms/package.json).
- Medusa scripts: dev/start/build/seed (apps/commerce/package.json).

## Scripts (root package.json)
- dev: `next dev`.
- dev:all: `pnpm -r --parallel dev` (runs workspace dev scripts, including CMS).
- build: `next build`.
- start: `next start`.
- lint: `eslint`.
- typecheck: `tsc --noEmit`.
- check: `pnpm lint && pnpm typecheck && pnpm build`.
- db:up: `docker compose -f infra/docker-compose.yml --env-file infra/.env up -d`.
- db:down: `docker compose -f infra/docker-compose.yml --env-file infra/.env down`.
- db:reset: `docker compose -f infra/docker-compose.yml --env-file infra/.env down -v`.

## Entrypoints & wiring
- App Router root layout: src/app/layout.tsx (imports globals.css, sets metadata, configures Geist fonts).
- Root page component: src/app/page.tsx.
- Global styles: src/app/globals.css.
- Image handling: next/image is used on the home page (src/app/page.tsx).
- Routing system: Next.js App Router inferred from src/app directory.
- Providers (React context, global state, auth, etc.): Not found.
- API routes (app/api or pages/api): Not found.
- Axios or other API client setup: Not found.
- Strapi entrypoint: apps/cms/src/index.ts.
- Strapi configuration: apps/cms/config/*.ts (server, database, admin, middlewares).
- Strapi admin app stubs: apps/cms/src/admin/* (example files).
- Medusa config: apps/commerce/medusa-config.ts.
- Medusa seed script: apps/commerce/src/scripts/seed.ts.

## Router map (App Router)
- / -> src/app/page.tsx.
- Other routes: Not found (no additional route folders under src/app).

## Data layer conventions
- Services folder: Not found.
- API client module: Not found.
- Query keys pattern (e.g., React Query): Not found.
- Local DB infra: docker-compose defines Postgres + Redis (infra/docker-compose.yml).
- Postgres init SQL: infra/postgres/init/01-create-dbs.sql.
- CMS database config: apps/cms/config/database.ts (defaults to sqlite at apps/cms/.tmp/data.db).
- Medusa database config: apps/commerce/medusa-config.ts (DATABASE_URL via env).

### Infra services
- Postgres service: epic0-postgres (infra/docker-compose.yml).
- Redis service: epic0-redis (infra/docker-compose.yml).
- Volumes: postgres_data and redis_data (infra/docker-compose.yml).

## State layer conventions
- Zustand store locations/patterns: Not found.
- Redux or other state libs: Not found.

## UI system
- Tailwind v4 enabled via @import "tailwindcss" (src/app/globals.css).
- Theme tokens: CSS variables in :root + @theme inline block (src/app/globals.css).
- Dark mode: prefers-color-scheme media query in globals (src/app/globals.css).
- Fonts: Geist + Geist Mono via next/font/google (src/app/layout.tsx).
- AntD wrappers: Not found.
- Shared components directory: Not found.

## Feature / folder structure
- App Router files live in src/app/.
- Static assets live in public/.
- Infra tooling lives in infra/ (docker-compose, env files, postgres init).
- Commerce app lives in apps/commerce.
- CMS app lives in apps/cms.

### Concrete examples
- Root layout: src/app/layout.tsx.
- Home page: src/app/page.tsx.
- Global styles: src/app/globals.css.
- Docker Compose: infra/docker-compose.yml.
- Postgres init: infra/postgres/init/01-create-dbs.sql.
- Commerce config: apps/commerce/medusa-config.ts.
- CMS entrypoint: apps/cms/src/index.ts.
- CMS config: apps/cms/config/server.ts.

## Public assets
- public/file.svg.
- public/globe.svg.
- public/next.svg.
- public/vercel.svg.
- public/window.svg.

## Env & config
### Env files
- infra/.env.example (template) and infra/.env (used by db scripts).
- apps/commerce/.env.template (Medusa env template).
- apps/commerce/.env (local Medusa env; gitignored).
- apps/commerce/.env.test (Medusa test env).
- apps/cms/.env.example (Strapi host/port/keys).
- apps/cms/.env (local CMS env file, if present).

### Env var names (from infra/.env.example)
- POSTGRES_PORT
- POSTGRES_USER
- POSTGRES_PASSWORD
- POSTGRES_DB
- POSTGRES_HOST
- REDIS_PORT
- REDIS_HOST

### Env var names (from apps/cms/.env.example)
- HOST
- PORT
- APP_KEYS
- API_TOKEN_SALT
- ADMIN_JWT_SECRET
- TRANSFER_TOKEN_SALT
- JWT_SECRET
- ENCRYPTION_KEY

### Env var names (from apps/commerce/.env.template)
- STORE_CORS
- ADMIN_CORS
- AUTH_CORS
- REDIS_URL
- JWT_SECRET
- COOKIE_SECRET
- DATABASE_URL
- DB_NAME

### Config files
- next.config.ts (Next config; reactCompiler enabled).
- tsconfig.json (TypeScript config + @/* path alias).
- eslint.config.mjs (ESLint config for Next).
- postcss.config.mjs (Tailwind postcss plugin).
- pnpm-workspace.yaml (workspace packages).
- .pnpmfile.cjs (pnpm hook for Windows esbuild).
- .nvmrc (Node version).
- apps/commerce/medusa-config.ts (Medusa config).
- apps/commerce/tsconfig.json (Medusa TS config).
- apps/commerce/jest.config.js (Medusa test config).
- apps/cms/config/*.ts (Strapi server, db, admin, middleware config).
- apps/cms/tsconfig.json (Strapi TS config).

## Workspace notes
- apps/commerce: Medusa backend (apps/commerce/package.json).
- apps/cms: Strapi CMS app with Strapi CLI scripts (apps/cms/package.json).

## Testing / linting
- Test script: Not found in root package.json.
- Lint script: pnpm lint (package.json).
- Typecheck script: pnpm typecheck (package.json).

## Safety / change rules (project + task conventions)
- Keep diffs minimal and targeted to requested changes.
- Avoid touching dependency versions or lockfiles unless required.
- Prefer existing structure; avoid new tooling unless requested.

### Verification commands (from package.json)
- pnpm lint
- pnpm typecheck
- pnpm build
- pnpm check
- pnpm dev
- pnpm db:up
- pnpm db:down
- pnpm db:reset

## Known sharp edges / gotchas
- Medusa requires DB migrations (`pnpm exec medusa db:setup`) before first run.
- infra Postgres port defaults to 5433 in infra/.env; ensure DATABASE_URL matches.
- Storefront uses React 19, CMS uses React 18 (separate dependency trees).
- Medusa admin uses React 18 (separate dependency tree from storefront).
- Strapi defaults to sqlite stored at apps/cms/.tmp/data.db unless DATABASE_* envs are set.
- Both pnpm-lock.yaml and package-lock.json exist at repo root; avoid updating the wrong lockfile.
