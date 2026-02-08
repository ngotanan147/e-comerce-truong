import "server-only";

import type {
  StoreListResponse,
  StoreProduct,
  StoreProductCategory,
  StoreRegion,
} from "./types";
import { normalizeHandle } from "./utils";

const PRODUCT_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,*options,+thumbnail,*images";

let cachedRegion: StoreRegion | null = null;
const VIETNAM_COUNTRY_CODE = "vn";
const VIETNAM_REGION_NAME = "vietnam";

function getCommerceBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_COMMERCE_URL ??
    process.env.COMMERCE_URL ??
    "http://localhost:9000"
  );
}

function getStorePublishableKey() {
  return (
    process.env.NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY ??
    process.env.COMMERCE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ??
    process.env.MEDUSA_PUBLISHABLE_KEY ??
    null
  );
}

function getFixedRegionId() {
  return (
    process.env.NEXT_PUBLIC_COMMERCE_REGION_ID ??
    process.env.COMMERCE_REGION_ID ??
    null
  );
}

function isVietnamRegion(region: StoreRegion) {
  const hasVietnamName = (region.name ?? "")
    .trim()
    .toLowerCase()
    .includes(VIETNAM_REGION_NAME);

  const hasVietnamCountry = (region.countries ?? []).some(
    (country) =>
      (country.iso_2 ?? "").trim().toLowerCase() === VIETNAM_COUNTRY_CODE
  );

  return hasVietnamName || hasVietnamCountry;
}

async function resolveRegionId(explicitRegionId?: string | null) {
  if (explicitRegionId) {
    return explicitRegionId;
  }

  const region = await getDefaultRegion();
  if (!region?.id) {
    throw new Error(
      "No store region available. Set NEXT_PUBLIC_COMMERCE_REGION_ID (or COMMERCE_REGION_ID) or seed a Vietnam region."
    );
  }

  return region.id;
}

async function fetchStoreJson<T>(path: string, init?: RequestInit) {
  const baseUrl = getCommerceBaseUrl();
  const isStorePath = path.startsWith("/store/");
  const publishableKey = isStorePath ? getStorePublishableKey() : null;

  if (isStorePath && !publishableKey) {
    throw new Error(
      "Missing Medusa publishable API key. Set NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY (or COMMERCE_PUBLISHABLE_KEY)."
    );
  }

  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (publishableKey) {
    headers.set("x-publishable-api-key", publishableKey);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Store API error (${response.status}) for ${path}`);
  }

  return (await response.json()) as T;
}

export async function getDefaultRegion() {
  if (cachedRegion) return cachedRegion;
  const data = await fetchStoreJson<{ regions: StoreRegion[] }>(
    "/store/regions?limit=100"
  );

  const regions = data.regions ?? [];
  if (!regions.length) {
    cachedRegion = null;
    return cachedRegion;
  }

  const fixedRegionId = getFixedRegionId();
  if (fixedRegionId) {
    const matchedById = regions.find((region) => region.id === fixedRegionId);
    if (matchedById) {
      cachedRegion = matchedById;
      return cachedRegion;
    }
  }

  const vietnamRegion = regions.find((region) => isVietnamRegion(region));
  cachedRegion = vietnamRegion ?? regions[0] ?? null;
  return cachedRegion;
}

export async function getCategoryByHandle(handle: string) {
  const params = new URLSearchParams({
    handle,
    limit: "25",
  });

  try {
    const data = await fetchStoreJson<
      StoreListResponse<StoreProductCategory>
    >(`/store/product-categories?${params.toString()}`);
    const categories = data.product_categories ?? [];
    const match = categories.find(
      (category) => normalizeHandle(category.handle ?? category.name) === handle
    );
    if (match) return match;
  } catch {
    // fall through to full list fallback
  }

  const fallback = await fetchStoreJson<
    StoreListResponse<StoreProductCategory>
  >("/store/product-categories?limit=100");

  return (
    fallback.product_categories?.find(
      (category) => normalizeHandle(category.handle ?? category.name) === handle
    ) ?? null
  );
}

export async function listCategories(options?: { limit?: number }) {
  const params = new URLSearchParams({
    limit: String(options?.limit ?? 100),
    offset: "0",
  });

  const data = await fetchStoreJson<StoreListResponse<StoreProductCategory>>(
    `/store/product-categories?${params.toString()}`
  );

  return data.product_categories ?? [];
}

export async function listProducts(options?: {
  regionId?: string | null;
  query?: string | null;
  categoryId?: string | null;
  limit?: number;
}) {
  const regionId = await resolveRegionId(options?.regionId);
  const params = new URLSearchParams({
    limit: String(options?.limit ?? 100),
    offset: "0",
    fields: PRODUCT_FIELDS,
  });

  params.set("region_id", regionId);

  if (options?.query) {
    params.set("q", options.query);
  }

  if (options?.categoryId) {
    params.append("category_id[]", options.categoryId);
  }

  const data = await fetchStoreJson<StoreListResponse<StoreProduct>>(
    `/store/products?${params.toString()}`
  );

  return data.products ?? [];
}

export async function getProductByHandle(handle: string, regionId?: string) {
  const resolvedRegionId = await resolveRegionId(regionId);
  const params = new URLSearchParams({
    handle,
    limit: "1",
    fields: PRODUCT_FIELDS,
  });

  params.set("region_id", resolvedRegionId);

  const data = await fetchStoreJson<StoreListResponse<StoreProduct>>(
    `/store/products?${params.toString()}`
  );

  return data.products?.[0] ?? null;
}
