import type { StorefrontCartItem } from "@/lib/storefront-cart";
import type {
  StoreCompleteCartResponse,
  StoreCreateCartInput,
  StoreCreateCartLineItemInput,
  StoreCreateCartResponse,
  StoreCreatePaymentCollectionResponse,
  StorePaymentProvider,
  StorePaymentProviderListResponse,
  StoreRegion,
  StoreShippingOptionListResponse,
} from "./types";

const DEFAULT_PROVIDER_ID = "pp_system_default";
const DEFAULT_MOCK_CUSTOMER_EMAIL = "mock-checkout@example.com";
const VIETNAM_COUNTRY_CODE = "vn";
const VIETNAM_REGION_NAME = "vietnam";
const VIETNAM_CURRENCY_CODE = "vnd";
const PRODUCT_SALES_CHANNEL_DISCOVERY_FIELDS = "id,*sales_channels";
const PRODUCT_SALES_CHANNEL_DISCOVERY_LIMIT = "50";
const CHECKOUT_PRICE_DISCOVERY_FIELDS = "*variants.id,*variants.calculated_price";
const CHECKOUT_PRICE_DISCOVERY_LIMIT = 100;

type StorefrontRequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
};

export type MockPaymentState = "success" | "failure" | "pending" | "cancel";

export type MockPaymentCheckoutInput = {
  items: StorefrontCartItem[];
  mockState: MockPaymentState;
};

export type MockPaymentCheckoutResult = {
  status: MockPaymentState;
  cartId: string;
  orderId: string | null;
  paymentCollectionId: string | null;
};

function getCommerceBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_COMMERCE_URL ??
    process.env.COMMERCE_URL ??
    "http://localhost:9000"
  );
}

function getStorePublishableKey() {
  const key =
    process.env.NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY ??
    process.env.COMMERCE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ??
    process.env.MEDUSA_PUBLISHABLE_KEY;

  if (!key) {
    throw new Error(
      "Missing Medusa publishable API key. Set NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY."
    );
  }

  return key;
}

async function parseApiError(response: Response) {
  const bodyText = await response.text();

  if (!bodyText.trim()) {
    return `Request failed (${response.status}).`;
  }

  try {
    const payload = JSON.parse(bodyText) as {
      message?: unknown;
      errors?: unknown;
    };
    if (typeof payload.message === "string" && payload.message.trim()) {
      if (Array.isArray(payload.errors)) {
        const firstError = payload.errors.find(
          (entry) => typeof entry === "string" && entry.trim()
        );
        if (typeof firstError === "string") {
          return `${payload.message} ${firstError}`;
        }
      }

      return payload.message;
    }
  } catch {
    // non-json response payloads can still be useful text
  }

  return bodyText.trim();
}

async function requestStorefront<T>(
  path: string,
  options: StorefrontRequestOptions = {}
) {
  const headers = new Headers();
  headers.set("Accept", "application/json");
  headers.set("x-publishable-api-key", getStorePublishableKey());

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${getCommerceBaseUrl()}${path}`, {
    method: options.method ?? "GET",
    headers,
    body:
      options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json()) as T;
}

function getMockEnvironmentHint() {
  const hints = [
    process.env.NEXT_PUBLIC_APP_ENV,
    process.env.NEXT_PUBLIC_ENVIRONMENT,
    process.env.NEXT_PUBLIC_DEPLOY_ENV,
    process.env.NEXT_PUBLIC_VERCEL_ENV,
  ]
    .map((value) => value?.trim().toLowerCase())
    .filter((value): value is string => Boolean(value));

  if (!hints.length) {
    return process.env.NODE_ENV?.trim().toLowerCase() ?? "";
  }

  return hints[0];
}

export function isMockPaymentEnvironmentEnabled() {
  const hint = getMockEnvironmentHint();

  if (!hint) {
    return process.env.NODE_ENV === "development";
  }

  if (
    hint === "development" ||
    hint === "dev" ||
    hint === "staging" ||
    hint === "preview"
  ) {
    return true;
  }

  if (hint === "production" || hint === "prod") {
    return false;
  }

  return process.env.NODE_ENV === "development";
}

function getFixedRegionId() {
  return (
    process.env.NEXT_PUBLIC_COMMERCE_REGION_ID ??
    process.env.COMMERCE_REGION_ID ??
    null
  );
}

function getFixedSalesChannelId() {
  return (
    process.env.NEXT_PUBLIC_COMMERCE_SALES_CHANNEL_ID ??
    process.env.COMMERCE_SALES_CHANNEL_ID ??
    null
  );
}

function hasVietnamCountry(region: StoreRegion) {
  return (region.countries ?? []).some(
    (country) =>
      (country.iso_2 ?? "").trim().toLowerCase() === VIETNAM_COUNTRY_CODE
  );
}

function isVietnamRegion(region: StoreRegion) {
  const hasVietnamName = (region.name ?? "")
    .trim()
    .toLowerCase()
    .includes(VIETNAM_REGION_NAME);

  const hasVietnamCountryMatch = hasVietnamCountry(region);

  return hasVietnamName || hasVietnamCountryMatch;
}

function normalizeCurrencyCode(value?: string | null) {
  const normalized = value?.trim().toLowerCase();
  return normalized ? normalized : null;
}

function isVietnamCurrencyRegion(region: StoreRegion) {
  return (
    normalizeCurrencyCode(region.currency_code) === VIETNAM_CURRENCY_CODE
  );
}

function hasRegionCountries(region: StoreRegion) {
  return (region.countries ?? []).length > 0;
}

function getPreferredCartCurrencyCode(items: StorefrontCartItem[]) {
  const scoreByCurrency = new Map<string, number>();

  for (const item of items) {
    const currencyCode = normalizeCurrencyCode(item.unitPriceCurrencyCode);
    if (!currencyCode) {
      continue;
    }

    const quantity = Math.max(1, Math.floor(item.quantity ?? 1));
    scoreByCurrency.set(
      currencyCode,
      (scoreByCurrency.get(currencyCode) ?? 0) + quantity
    );
  }

  let preferred: string | null = null;
  let topScore = 0;

  for (const [currencyCode, score] of scoreByCurrency.entries()) {
    if (score > topScore) {
      preferred = currencyCode;
      topScore = score;
    }
  }

  return preferred;
}

function hasCalculatedPriceAmount(
  calculatedPrice: unknown
): calculatedPrice is
  | number
  | string
  | {
      calculated_amount?: unknown;
      calculated_price?: unknown;
      amount?: unknown;
      original_amount?: unknown;
    } {
  if (typeof calculatedPrice === "number") {
    return Number.isFinite(calculatedPrice);
  }

  if (typeof calculatedPrice === "string") {
    const normalized = calculatedPrice.trim();
    return normalized.length > 0 && Number.isFinite(Number(normalized));
  }

  if (!calculatedPrice || typeof calculatedPrice !== "object") {
    return false;
  }

  const priceShape = calculatedPrice as {
    calculated_amount?: unknown;
    calculated_price?: unknown;
    amount?: unknown;
    original_amount?: unknown;
  };
  const rawAmount =
    priceShape.calculated_amount ??
    priceShape.calculated_price ??
    priceShape.amount ??
    priceShape.original_amount;

  if (typeof rawAmount === "number") {
    return Number.isFinite(rawAmount);
  }

  if (typeof rawAmount === "string") {
    const normalized = rawAmount.trim();
    return normalized.length > 0 && Number.isFinite(Number(normalized));
  }

  return false;
}

async function resolveRegion(preferredCurrencyCode?: string | null) {
  const response = await requestStorefront<{ regions: StoreRegion[] }>(
    "/store/regions?limit=100"
  );
  const regions = response.regions ?? [];

  if (!regions.length) {
    throw new Error("No store region available for checkout.");
  }

  const fixedRegionId = getFixedRegionId();
  if (fixedRegionId) {
    const fixedRegion = regions.find((region) => region.id === fixedRegionId);
    if (fixedRegion) {
      return fixedRegion;
    }
  }

  const preferredCurrency = normalizeCurrencyCode(preferredCurrencyCode);
  if (preferredCurrency) {
    const byCurrencyAndCountry = regions.find(
      (region) =>
        normalizeCurrencyCode(region.currency_code) === preferredCurrency &&
        hasVietnamCountry(region)
    );
    if (byCurrencyAndCountry) {
      return byCurrencyAndCountry;
    }

    const byCurrency = regions.find(
      (region) =>
        normalizeCurrencyCode(region.currency_code) === preferredCurrency &&
        hasRegionCountries(region)
    );
    if (byCurrency) {
      return byCurrency;
    }
  }

  const vietnamByCurrencyAndCountry = regions.find(
    (region) => isVietnamCurrencyRegion(region) && hasVietnamCountry(region)
  );
  if (vietnamByCurrencyAndCountry) {
    return vietnamByCurrencyAndCountry;
  }

  const vietnamRegionByCountry = regions.find((region) =>
    hasVietnamCountry(region)
  );
  if (vietnamRegionByCountry) {
    return vietnamRegionByCountry;
  }

  const vietnamRegion = regions.find((region) => isVietnamRegion(region));
  return vietnamRegion ?? regions[0];
}

type SalesChannelDiscoveryProduct = {
  sales_channels?:
    | {
        id?: string | null;
      }[]
    | null;
};

function getDistinctSalesChannelIds(
  products: SalesChannelDiscoveryProduct[] | null | undefined
) {
  const ids = new Set<string>();

  for (const product of products ?? []) {
    for (const channel of product.sales_channels ?? []) {
      const id = channel.id?.trim();
      if (id) {
        ids.add(id);
      }
    }
  }

  return Array.from(ids);
}

async function resolveSalesChannelId(regionId: string) {
  const fixedSalesChannelId = getFixedSalesChannelId()?.trim();
  if (fixedSalesChannelId) {
    return fixedSalesChannelId;
  }

  const params = new URLSearchParams({
    limit: PRODUCT_SALES_CHANNEL_DISCOVERY_LIMIT,
    offset: "0",
    fields: PRODUCT_SALES_CHANNEL_DISCOVERY_FIELDS,
    region_id: regionId,
  });

  try {
    const response = await requestStorefront<{
      products?: SalesChannelDiscoveryProduct[] | null;
    }>(`/store/products?${params.toString()}`);

    const uniqueChannelIds = getDistinctSalesChannelIds(response.products);
    return uniqueChannelIds.length === 1 ? uniqueChannelIds[0] : null;
  } catch {
    return null;
  }
}

function buildMockAddress(countryCode: string) {
  return {
    first_name: "Mock",
    last_name: "Customer",
    address_1: "123 Mock Street",
    city: "Mock City",
    country_code: countryCode,
    postal_code: "00000",
  };
}

async function createCart(region: StoreRegion, salesChannelId?: string | null) {
  const countryCode =
    region.countries?.[0]?.iso_2?.trim().toLowerCase() ??
    (isVietnamRegion(region) ? VIETNAM_COUNTRY_CODE : "us");
  const address = buildMockAddress(countryCode);
  const payload: StoreCreateCartInput = {
    region_id: region.id,
    sales_channel_id: salesChannelId ?? undefined,
    email: DEFAULT_MOCK_CUSTOMER_EMAIL,
    shipping_address: address,
    billing_address: address,
  };

  const response = await requestStorefront<StoreCreateCartResponse>(
    "/store/carts",
    {
      method: "POST",
      body: payload,
    }
  );

  if (!response?.cart?.id) {
    throw new Error("Could not create checkout cart.");
  }

  return response.cart.id;
}

function normalizeCartItems(items: StorefrontCartItem[]) {
  return items.reduce<StoreCreateCartLineItemInput[]>((acc, item) => {
    const variantId = item.variantId?.trim();
    if (!variantId) return acc;

    const quantity = Math.max(0, Math.floor(item.quantity ?? 0));
    if (quantity <= 0) return acc;

    acc.push({
      variant_id: variantId,
      quantity,
    });

    return acc;
  }, []);
}

async function findVariantsMissingRegionPrices(
  regionId: string,
  lineItems: StoreCreateCartLineItemInput[],
  salesChannelId?: string | null
) {
  const unresolvedVariantIds = new Set(
    lineItems
      .map((lineItem) => lineItem.variant_id.trim())
      .filter((variantId) => Boolean(variantId))
  );

  if (!unresolvedVariantIds.size) {
    return [];
  }

  let offset = 0;
  while (unresolvedVariantIds.size) {
    const params = new URLSearchParams({
      limit: String(CHECKOUT_PRICE_DISCOVERY_LIMIT),
      offset: String(offset),
      fields: CHECKOUT_PRICE_DISCOVERY_FIELDS,
      region_id: regionId,
    });

    if (salesChannelId?.trim()) {
      params.set("sales_channel_id", salesChannelId.trim());
    }

    const response = await requestStorefront<{
      products?:
        | {
            variants?:
              | {
                  id?: string | null;
                  calculated_price?: unknown;
                }[]
              | null;
          }[]
        | null;
    }>(`/store/products?${params.toString()}`);

    const products = response.products ?? [];
    if (!products.length) {
      break;
    }

    for (const product of products) {
      for (const variant of product.variants ?? []) {
        const variantId = variant.id?.trim();
        if (!variantId || !unresolvedVariantIds.has(variantId)) {
          continue;
        }

        if (hasCalculatedPriceAmount(variant.calculated_price)) {
          unresolvedVariantIds.delete(variantId);
        }

        if (!unresolvedVariantIds.size) {
          return [];
        }
      }
    }

    if (products.length < CHECKOUT_PRICE_DISCOVERY_LIMIT) {
      break;
    }

    offset += CHECKOUT_PRICE_DISCOVERY_LIMIT;
  }

  return Array.from(unresolvedVariantIds);
}

async function addLineItems(
  cartId: string,
  lineItems: StoreCreateCartLineItemInput[]
) {
  if (!lineItems.length) {
    throw new Error("Your cart has no valid items for checkout.");
  }

  for (const lineItem of lineItems) {
    await requestStorefront<StoreCreateCartResponse>(
      `/store/carts/${cartId}/line-items`,
      {
        method: "POST",
        body: lineItem,
      }
    );
  }
}

async function addShippingMethod(cartId: string) {
  const optionsResponse = await requestStorefront<StoreShippingOptionListResponse>(
    `/store/shipping-options?cart_id=${encodeURIComponent(cartId)}`
  );
  const shippingOptions = optionsResponse.shipping_options ?? [];

  if (!shippingOptions.length) {
    throw new Error(
      "No shipping options are available for this cart. Configure a shipping option in Medusa before running Success mock checkout."
    );
  }

  const optionErrors: string[] = [];

  for (const option of shippingOptions) {
    const optionId = option.id?.trim();
    if (!optionId) {
      continue;
    }

    try {
      await requestStorefront<StoreCreateCartResponse>(
        `/store/carts/${cartId}/shipping-methods`,
        {
          method: "POST",
          body: {
            option_id: optionId,
          },
        }
      );

      return;
    } catch (error) {
      optionErrors.push(
        error instanceof Error && error.message
          ? error.message
          : `Failed to attach shipping option ${optionId}.`
      );
    }
  }

  const firstAttachError = optionErrors[0];
  if (firstAttachError) {
    throw new Error(
      `Could not attach a shipping method for this checkout cart. ${firstAttachError}`
    );
  }

  throw new Error(
    "Could not attach a shipping method for this checkout cart."
  );
}

function pickPaymentProvider(paymentProviders: StorePaymentProvider[]) {
  const exactMatch = paymentProviders.find(
    (provider) => provider.id === DEFAULT_PROVIDER_ID
  );
  if (exactMatch) return exactMatch.id;

  const systemMatch = paymentProviders.find((provider) =>
    provider.id.toLowerCase().includes("system")
  );
  if (systemMatch) return systemMatch.id;

  return paymentProviders[0]?.id ?? null;
}

async function resolvePaymentProviderId(regionId: string) {
  const response = await requestStorefront<StorePaymentProviderListResponse>(
    `/store/payment-providers?region_id=${encodeURIComponent(regionId)}`
  );
  const providerId = pickPaymentProvider(response.payment_providers ?? []);

  if (!providerId) {
    throw new Error("No payment provider available for this region.");
  }

  return providerId;
}

async function createPaymentCollection(cartId: string) {
  const response = await requestStorefront<StoreCreatePaymentCollectionResponse>(
    "/store/payment-collections",
    {
      method: "POST",
      body: {
        cart_id: cartId,
      },
    }
  );

  const paymentCollectionId = response.payment_collection?.id;
  if (!paymentCollectionId) {
    throw new Error("Could not create payment collection.");
  }

  return paymentCollectionId;
}

async function initializePaymentSession(
  paymentCollectionId: string,
  providerId: string,
  mockState: MockPaymentState
) {
  await requestStorefront<StoreCreatePaymentCollectionResponse>(
    `/store/payment-collections/${paymentCollectionId}/payment-sessions`,
    {
      method: "POST",
      body: {
        provider_id: providerId,
        data: {
          mock_state: mockState,
        },
      },
    }
  );
}

async function completeCart(cartId: string) {
  const response = await requestStorefront<StoreCompleteCartResponse>(
    `/store/carts/${cartId}/complete`,
    { method: "POST" }
  );

  if (response.type === "order") {
    const orderId = response.order?.id?.trim();
    if (!orderId) {
      throw new Error("Checkout completed but no order ID was returned.");
    }

    return orderId;
  }

  throw new Error(response.error?.message ?? "Could not complete cart.");
}

export async function executeMockPaymentCheckout(
  input: MockPaymentCheckoutInput
): Promise<MockPaymentCheckoutResult> {
  const lineItems = normalizeCartItems(input.items);
  if (!lineItems.length) {
    throw new Error("Your cart has no valid items for checkout.");
  }

  const preferredCurrencyCode = getPreferredCartCurrencyCode(input.items);
  const region = await resolveRegion(preferredCurrencyCode);
  const salesChannelId = await resolveSalesChannelId(region.id);
  const variantIdsWithoutPricing = await findVariantsMissingRegionPrices(
    region.id,
    lineItems,
    salesChannelId
  );
  if (variantIdsWithoutPricing.length) {
    const currencyCode =
      normalizeCurrencyCode(region.currency_code)?.toUpperCase() ??
      "UNKNOWN";
    throw new Error(
      `Some cart variants don't have prices for region ${region.name ?? region.id} (${currencyCode}): ${variantIdsWithoutPricing.join(
        ", "
      )}.`
    );
  }

  const cartId = await createCart(region, salesChannelId);
  await addLineItems(cartId, lineItems);

  if (input.mockState === "success") {
    await addShippingMethod(cartId);
  }

  const providerId = await resolvePaymentProviderId(region.id);
  const paymentCollectionId = await createPaymentCollection(cartId);
  await initializePaymentSession(
    paymentCollectionId,
    providerId,
    input.mockState
  );

  if (input.mockState !== "success") {
    return {
      status: input.mockState,
      cartId,
      orderId: null,
      paymentCollectionId,
    };
  }

  const orderId = await completeCart(cartId);
  return {
    status: "success",
    cartId,
    orderId,
    paymentCollectionId,
  };
}
