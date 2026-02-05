# Store API Contract (Medusa)

## Scope
This document defines the Medusa Store API contract the storefront uses to resolve products, options, variants, pricing, and inventory. It does not cover Admin API endpoints, custom routes, or CMS endpoints.

## Source
Endpoints and fields below are sourced from the official Medusa v2 Store API documentation (not from repo files). See the Medusa docs at `https://docs.medusajs.com/v2` (Store API reference).

## Base URL and Prefix
- Base origin: commerce backend (default local `http://localhost:9000`).
- Base path: `/store`.

## Endpoints

### List products
- `GET /store/products`
- Use `handle` to resolve a product by handle.

Example (handle + pricing + inventory + options):
```
GET /store/products?handle=evergreen-hoodie&fields=*variants.calculated_price,+variants.inventory_quantity,*options&region_id={region_id}
```

### Get product by id
- `GET /store/products/:id`
- Use the same `fields` and `region_id` params as needed for pricing and inventory.

Example:
```
GET /store/products/prod_123?fields=*variants.calculated_price,+variants.inventory_quantity,*options&region_id={region_id}
```

## Query Params (Storefront Basics)
- `fields=*variants.calculated_price,+variants.inventory_quantity,*options` to include variant pricing, inventory quantity, and product options.
- `region_id` is required when calculated prices are needed (pricing is region-scoped).
- `handle` may be used on `/store/products` to resolve a product by handle.

## Availability Truth Source
Use the variant inventory flags as the source of truth:
- `manage_inventory = false` -> treat as in stock (inventory not tracked).
- `manage_inventory = true` -> use `inventory_quantity > 0` for availability.

## Variant Selection Note (Options -> Variant)
`product.options` defines the option titles (for example `Color`, `Size`). Each `variant.options` entry maps an option to a selected value. To match a user selection, find the variant where every selected option matches `variant.options`.

Example mapping:
```
selected = { Color: "Black", Size: "M" }
match variant.options where:
  option.title == "Color" && value == "Black"
  option.title == "Size" && value == "M"
```
