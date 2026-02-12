import "server-only";

import type {
  StoreListResponse,
  StoreProduct,
  StoreProductCategory,
  StoreRegion,
} from "./types";
import { normalizeHandle } from "./utils";

const PRODUCT_FIELDS =
  "*variants.calculated_price,*variants.prices,+variants.inventory_quantity,*options,+thumbnail,*images";

let cachedRegion: StoreRegion | null = null;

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
  const regionId =
    process.env.NEXT_PUBLIC_COMMERCE_REGION_ID ??
    process.env.COMMERCE_REGION_ID;

  if (!regionId?.trim()) {
    throw new Error(
      "Missing fixed commerce region ID. Set NEXT_PUBLIC_COMMERCE_REGION_ID (or COMMERCE_REGION_ID) for Vietnam-only mode."
    );
  }

  return regionId.trim();
}

function getFixedSalesChannelId() {
  return (
    process.env.NEXT_PUBLIC_COMMERCE_SALES_CHANNEL_ID ??
    process.env.COMMERCE_SALES_CHANNEL_ID ??
    null
  );
}

async function resolveRegionId(explicitRegionId?: string | null) {
  const fixedRegionId = getFixedRegionId();

  if (explicitRegionId && explicitRegionId !== fixedRegionId) {
    throw new Error(
      `Region override is not allowed in Vietnam-only mode. Expected ${fixedRegionId}, received ${explicitRegionId}.`
    );
  }

  return fixedRegionId;
}

type StoreApiErrorPayload = {
  type?: unknown;
  message?: unknown;
  errors?: unknown;
};

class StoreApiError extends Error {
  status: number;
  path: string;
  type: string | null;

  constructor(input: {
    status: number;
    path: string;
    message: string;
    type?: string | null;
  }) {
    super(input.message);
    this.name = "StoreApiError";
    this.status = input.status;
    this.path = input.path;
    this.type = input.type ?? null;
  }
}

async function parseStoreApiError(response: Response) {
  const text = await response.text();
  const fallback = text.trim() || `Request failed (${response.status}).`;

  try {
    const payload = JSON.parse(text) as StoreApiErrorPayload;
    const message =
      typeof payload.message === "string" && payload.message.trim()
        ? payload.message.trim()
        : fallback;
    const type =
      typeof payload.type === "string" && payload.type.trim()
        ? payload.type.trim()
        : null;

    return { message, type };
  } catch {
    return { message: fallback, type: null };
  }
}

function isInvalidSalesChannelForPublishableKeyError(error: unknown) {
  if (!(error instanceof StoreApiError)) return false;
  if (error.status !== 400) return false;

  const normalizedMessage = error.message.toLowerCase();
  const normalizedType = (error.type ?? "").toLowerCase();

  return (
    normalizedType === "invalid_data" &&
    normalizedMessage.includes("sales channel") &&
    normalizedMessage.includes("publishable key")
  );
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
    const { message, type } = await parseStoreApiError(response);
    throw new StoreApiError({
      status: response.status,
      path,
      type,
      message: `Store API error (${response.status}) for ${path}: ${message}`,
    });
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
    throw new Error("No store regions available from commerce API.");
  }

  const fixedRegionId = getFixedRegionId();
  const matchedById = regions.find((region) => region.id === fixedRegionId);
  if (!matchedById) {
    throw new Error(
      `Configured region ${fixedRegionId} was not found in /store/regions.`
    );
  }

  cachedRegion = matchedById;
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
  salesChannelId?: string | null;
  query?: string | null;
  categoryId?: string | null;
  limit?: number;
}) {
  const regionId = await resolveRegionId(options?.regionId);
  const salesChannelId =
    options?.salesChannelId?.trim() || getFixedSalesChannelId()?.trim() || null;
  const params = new URLSearchParams({
    limit: String(options?.limit ?? 100),
    offset: "0",
    fields: PRODUCT_FIELDS,
  });

  params.set("region_id", regionId);
  if (salesChannelId) {
    params.set("sales_channel_id", salesChannelId);
  }

  if (options?.query) {
    params.set("q", options.query);
  }

  if (options?.categoryId) {
    params.append("category_id[]", options.categoryId);
  }

  const requestPath = () => `/store/products?${params.toString()}`;

  let data: StoreListResponse<StoreProduct>;
  try {
    data = await fetchStoreJson<StoreListResponse<StoreProduct>>(requestPath());
  } catch (error) {
    if (salesChannelId && isInvalidSalesChannelForPublishableKeyError(error)) {
      params.delete("sales_channel_id");
      data = await fetchStoreJson<StoreListResponse<StoreProduct>>(requestPath());
    } else {
      throw error;
    }
  }

  return data.products ?? [];
}

export async function getProductByHandle(handle: string, regionId?: string) {
  const resolvedRegionId = await resolveRegionId(regionId);
  const salesChannelId = getFixedSalesChannelId()?.trim() || null;
  const params = new URLSearchParams({
    handle,
    limit: "1",
    fields: PRODUCT_FIELDS,
  });

  params.set("region_id", resolvedRegionId);
  if (salesChannelId) {
    params.set("sales_channel_id", salesChannelId);
  }

  const requestPath = () => `/store/products?${params.toString()}`;

  let data: StoreListResponse<StoreProduct>;
  try {
    data = await fetchStoreJson<StoreListResponse<StoreProduct>>(requestPath());
  } catch (error) {
    if (salesChannelId && isInvalidSalesChannelForPublishableKeyError(error)) {
      params.delete("sales_channel_id");
      data = await fetchStoreJson<StoreListResponse<StoreProduct>>(requestPath());
    } else {
      throw error;
    }
  }

  return data.products?.[0] ?? null;
}
