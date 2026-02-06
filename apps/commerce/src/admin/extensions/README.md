# Medusa Admin Extensions

Use this folder for implementation code of custom Admin extensions.

## Folder layout
- `routes/`: route page implementation and route-local modules.
- `widgets/`: widget components and related helpers.
- `shared/`: optional shared UI/helpers for code reused across multiple routes/widgets.

### Route-local convention
For non-trivial routes, keep the route entry file thin and split implementation by concern:

```text
extensions/routes/<route-name>/
  components/
  hooks/
  api/
  types/
  utils/
  state/
  <route-name>-page.tsx
```

Keep helpers route-local unless they are reused by multiple extensions, then move to `extensions/shared/*`.

## Registration rule
Medusa discovers extension entrypoints from:
- `apps/commerce/src/admin/routes/**/page.tsx`
- `apps/commerce/src/admin/widgets/**/*.tsx`

Keep those files thin and point them to implementation files in this `extensions/` folder.

## Current demo entries
- Route: `apps/commerce/src/admin/routes/dashboard-demo/page.tsx`
- Route: `apps/commerce/src/admin/routes/egen-price-editor/page.tsx`
- Widget: `apps/commerce/src/admin/widgets/egen-tools.tsx`

## Add new route/widget next
1. Create implementation files under `extensions/routes` or `extensions/widgets`.
2. Add a registration file under `src/admin/routes` or `src/admin/widgets`.
3. Export route config with `defineRouteConfig` or widget config with `defineWidgetConfig`.
