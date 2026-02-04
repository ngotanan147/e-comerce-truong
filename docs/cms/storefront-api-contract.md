# Storefront API Contract (CMS)

## Scope
This document defines the CMS REST contract that the Next.js storefront consumes. It focuses on the four Strapi content types used by the storefront (home page, site setting, banners, static pages), required `populate` parameters, banner filtering rules, and commerce product reference mapping. It is based on the current Strapi v5.34.0 schema and the MVP seed data.

## Base URL and Prefix
- Base origin comes from `HOST` and `PORT` in `apps/cms/.env` (defaults: `0.0.0.0:1337`).
- REST base path is `/api` (Strapi default; no custom prefix configured).
- Example local base URL: `http://localhost:1337/api`.

## Endpoints
All endpoints below are Strapi REST defaults under the `/api` prefix.

### Home Page (single type)
- `GET /api/home-page`
- Draft/publish: enabled (published only by default).

Required `populate`:
- `seo` (including `seo.shareImage`)
- `sections` dynamic zone and nested media/components

Recommended request:
```
GET /api/home-page?
  populate[seo][populate]=shareImage&
  populate[sections][on][home.hero][populate]=backgroundImage,primaryCta,secondaryCta&
  populate[sections][on][home.banner-slot][populate]=image,cta&
  populate[sections][on][home.featured-products][populate][products][populate]=imageOverride&
  populate[sections][on][home.content-block][populate]=image,cta
```

### Site Setting (single type)
- `GET /api/site-setting`
- Draft/publish: disabled (always published).

Required `populate`:
- `logo`, `favicon` (media)
- `defaultSeo` (including `defaultSeo.shareImage`)
- `socialLinks`, `headerNav`, `footerNav`, `announcementLink`

Recommended request:
```
GET /api/site-setting?
  populate[logo]=*&
  populate[favicon]=*&
  populate[defaultSeo][populate]=shareImage&
  populate[socialLinks]=*&
  populate[headerNav]=*&
  populate[footerNav]=*&
  populate[announcementLink]=*
```

### Banners (collection type)
- `GET /api/banners`
- Draft/publish: enabled (published only by default).

Required `populate`:
- `image`, `mobileImage` (media)
- `cta`

Recommended request:
```
GET /api/banners?populate[image]=*&populate[mobileImage]=*&populate[cta]=*
```

### Static Pages (collection type)
- `GET /api/static-pages`
- Draft/publish: enabled (published only by default).

Required `populate`:
- `seo` (including `seo.shareImage`)
- `heroImage` (media)

Recommended request:
```
GET /api/static-pages?populate[seo][populate]=shareImage&populate[heroImage]=*
```

## Populate Notes by Component
Use these when building custom queries:
- `common.seo` -> `shareImage`
- `home.hero` -> `backgroundImage`, `primaryCta`, `secondaryCta`
- `home.banner-slot` -> `image`, `cta`
- `home.content-block` -> `image`, `cta`
- `home.featured-products` -> `products` (commerce.product-ref) and `products.imageOverride`
- `commerce.product-ref` -> `imageOverride`

## Banner Filtering Rules (Storefront)
The CMS does not enforce banner selection rules server-side. The storefront must filter and order banners client-side:
1. Match `placement` to the desired surface: `home`, `sitewide`, `collection`, or `product`.
2. Require `isActive = true`.
3. Enforce time window:
   - Include if `startAt` is null or `startAt <= now`.
   - Include if `endAt` is null or `endAt >= now`.
4. Order by `priority` descending (higher number first). If priorities match, fall back to a stable secondary order (for example `updatedAt` desc).

## Commerce Product References (product_handle[])
Home page featured products use the `commerce.product-ref` component:
- `product_handle` (required): the canonical identifier for the commerce product.
- `product_id` (optional): use if a stable commerce ID is already known.
- `labelOverride` / `imageOverride`: optional overrides for display.
- `order`: client-side ordering signal.

Storefront mapping guidance:
- Resolve products by `product_handle` first; use `product_id` only if the commerce backend provides it.
- The specific Medusa endpoint for resolving handles is **TBD** (commerce service is not implemented in this repo yet).

## Draft/Publish Behavior
- `home-page`, `banners`, and `static-pages` have draft/publish enabled.
- `site-setting` does not.
- REST responses default to published entries only. Accessing drafts requires Strapi preview/draft query params and appropriate permissions.

## Example Response Shapes
Short examples below mirror Strapi REST response wrappers (data/attributes) and MVP seed data.

### Home Page
```json
{
  "data": {
    "id": 1,
    "attributes": {
      "title": "Home",
      "seo": {
        "metaTitle": "Home | E-Commerce Store",
        "metaDescription": "Discover featured essentials and seasonal favorites."
      },
      "sections": [
        {
          "__component": "home.hero",
          "headline": "Elevate your daily essentials.",
          "backgroundImage": { "data": { "id": 5, "attributes": { "url": "/uploads/seed.png" } } },
          "primaryCta": { "label": "Shop now", "url": "/shop", "isExternal": false }
        },
        {
          "__component": "home.featured-products",
          "title": "Featured picks",
          "products": [
            { "product_handle": "evergreen-hoodie", "order": 1 }
          ]
        }
      ]
    }
  }
}
```

### Site Setting
```json
{
  "data": {
    "id": 1,
    "attributes": {
      "siteName": "E-Commerce Store",
      "logo": { "data": { "id": 5, "attributes": { "url": "/uploads/seed.png" } } },
      "defaultSeo": { "metaTitle": "E-Commerce Store" },
      "socialLinks": [
        { "platform": "facebook", "url": "https://facebook.com/ecommerce" }
      ]
    }
  }
}
```

### Banners (collection)
```json
{
  "data": [
    {
      "id": 3,
      "attributes": {
        "name": "Home Top Banner 1",
        "placement": "home",
        "isActive": true,
        "priority": 10,
        "image": { "data": { "id": 5, "attributes": { "url": "/uploads/seed.png" } } },
        "cta": { "label": "Shop new", "url": "/collections/new", "isExternal": false }
      }
    }
  ],
  "meta": {
    "pagination": { "page": 1, "pageSize": 25, "pageCount": 1, "total": 1 }
  }
}
```

### Static Pages (collection)
```json
{
  "data": [
    {
      "id": 4,
      "attributes": {
        "title": "About Us",
        "slug": "about",
        "content": [
          { "type": "paragraph", "children": [{ "type": "text", "text": "We build essentials..." }] }
        ],
        "heroImage": { "data": { "id": 5, "attributes": { "url": "/uploads/seed.png" } } },
        "showInFooter": true,
        "footerOrder": 1
      }
    }
  ],
  "meta": {
    "pagination": { "page": 1, "pageSize": 25, "pageCount": 1, "total": 1 }
  }
}
```

## Notes and Limitations
- `populate` can be expensive for deep dynamic zones; prefer explicit populate paths over `populate=*`.
- Banner filtering (active window, placement, ordering) is a storefront responsibility.
- Strapi REST response wrappers (`data`, `attributes`, `meta.pagination`) are included here; if Strapi changes wrapper formats, update this contract.
