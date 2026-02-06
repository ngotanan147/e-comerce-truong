# Medusa Admin Extensions

Use this folder for implementation code of custom Admin extensions.

## Folder layout
- `routes/`: route page components and related helpers.
- `widgets/`: widget components and related helpers.
- `shared/`: optional shared UI helpers used by both routes/widgets.

## Registration rule
Medusa discovers extension entrypoints from:
- `apps/commerce/src/admin/routes/**/page.tsx`
- `apps/commerce/src/admin/widgets/**/*.tsx`

Keep those files thin and point them to implementation files in this `extensions/` folder.

## Current demo entries
- Route: `apps/commerce/src/admin/routes/dashboard-demo/page.tsx`
- Widget: `apps/commerce/src/admin/widgets/egen-tools.tsx`

## Add new route/widget next
1. Create implementation file under `extensions/routes` or `extensions/widgets`.
2. Add a registration file under `src/admin/routes` or `src/admin/widgets`.
3. Export route config with `defineRouteConfig` or widget config with `defineWidgetConfig`.
