# Repo Context (ChatGPT Web)

## Overview
- Repo type: pnpm workspace monorepo; storefront lives at repo root, placeholder workspaces under apps/ (README.md).
- UI framework: Next.js App Router (src/app/).
- Language: TypeScript + React (tsconfig.json, package.json).
- Styling: Tailwind CSS v4 via PostCSS import (src/app/globals.css, postcss.config.mjs).

## Repo layout (top-level)
- apps/ (workspace placeholders for commerce + CMS).
- infra/ (local Postgres + Redis docker-compose and init SQL).
- public/ (static assets for Next.js).
- src/ (Next.js App Router source).
- docs/ (repository documentation).
- skills/ (local skill definitions for Codex).

## Stack & tooling
### Runtime / package manager
- Node version file: 22.12.0 (.nvmrc).
- Node engines: >=22.12.0 <23 (package.json).
- Package manager: pnpm@9.0.0 (package.json).
- Workspace config: pnpm-workspace.yaml (packages: apps/*).

### Frameworks / libraries
- next@16.1.6 (package.json).
- react@19.2.3 (package.json).
- react-dom@19.2.3 (package.json).

### Tooling / build
- TypeScript 5.9.3 (package.json).
- ESLint 9.39.2 + eslint-config-next (package.json, eslint.config.mjs).
- Tailwind CSS 4.1.18 + @tailwindcss/postcss (package.json, postcss.config.mjs).
- React Compiler: enabled (reactCompiler: true in next.config.ts).

### Paths / aliases
- TS path alias: @/* -> ./src/* (tsconfig.json).

## Scripts (root package.json)
- dev: `next dev`.
- dev:all: `pnpm -r --parallel dev`.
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

## Router map (App Router)
- / -> src/app/page.tsx.
- Other routes: Not found (no additional route folders under src/app).

## Data layer conventions
- Services folder: Not found.
- API client module: Not found.
- Query keys pattern (e.g., React Query): Not found.
- Local DB infra: docker-compose defines Postgres + Redis (infra/docker-compose.yml).
- Postgres init SQL: infra/postgres/init/01-create-dbs.sql.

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
- Workspace placeholders live in apps/commerce and apps/cms.

### Concrete examples
- Root layout: src/app/layout.tsx.
- Home page: src/app/page.tsx.
- Global styles: src/app/globals.css.
- Docker Compose: infra/docker-compose.yml.
- Postgres init: infra/postgres/init/01-create-dbs.sql.
- Placeholder commerce app: apps/commerce/README.md.
- Placeholder CMS app: apps/cms/README.md.

## Public assets
- public/file.svg.
- public/globe.svg.
- public/next.svg.
- public/vercel.svg.
- public/window.svg.

## Env & config
### Env files
- infra/.env.example (template) and infra/.env (used by db scripts).
- apps/commerce/.env.example (placeholder, no vars).
- apps/cms/.env.example (placeholder, no vars).

### Env var names (from infra/.env.example)
- POSTGRES_PORT
- POSTGRES_USER
- POSTGRES_PASSWORD
- POSTGRES_DB
- POSTGRES_HOST
- REDIS_PORT
- REDIS_HOST

### Config files
- next.config.ts (Next config; reactCompiler enabled).
- tsconfig.json (TypeScript config + @/* path alias).
- eslint.config.mjs (ESLint config for Next).
- postcss.config.mjs (Tailwind postcss plugin).
- pnpm-workspace.yaml (workspace packages).
- .nvmrc (Node version).

## Workspace notes
- apps/commerce: placeholder package; scripts print scaffold reminder (apps/commerce/package.json).
- apps/cms: placeholder package; scripts print scaffold reminder (apps/cms/package.json).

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
- apps/commerce and apps/cms are placeholders only (apps/*/package.json, README.md).
- Only a single route currently exists: / (src/app/page.tsx).
- No data/state layer or API client conventions present yet.
- Tailwind v4 is configured via @import with no tailwind.config file present.
- Both pnpm-lock.yaml and package-lock.json exist at repo root; avoid updating the wrong lockfile.
- src_v2.zip exists at repo root; contents not inspected (src_v2.zip).
