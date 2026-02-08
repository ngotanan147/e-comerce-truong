export const STOREFRONT_CART_KEY = "storefront-cart";

const STOREFRONT_CART_UPDATED_EVENT = "storefront-cart-updated";

export type StorefrontCartItem = {
  variantId: string;
  quantity: number;
  addedAt: string;
  productTitle?: string;
  productHandle?: string;
  variantTitle?: string;
  productImageUrl?: string;
  unitPriceAmount?: number;
  unitPriceCurrencyCode?: string;
};

type AddStorefrontCartItemInput = {
  variantId: string;
  quantity?: number;
  addedAt?: string;
  productTitle?: string;
  productHandle?: string;
  variantTitle?: string;
  productImageUrl?: string;
  unitPriceAmount?: number;
  unitPriceCurrencyCode?: string;
};

function toPositiveInteger(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

function toOptionalString(value: unknown) {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function toOptionalCurrencyCode(value: unknown) {
  const currency = toOptionalString(value);
  return currency ? currency.toUpperCase() : undefined;
}

function toNonNegativeNumber(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }

  return Math.max(0, value);
}

function sanitizeCartItems(value: unknown): StorefrontCartItem[] {
  if (!Array.isArray(value)) return [];

  return value.reduce<StorefrontCartItem[]>((acc, item) => {
    if (!item || typeof item !== "object") return acc;

    const parsed = item as Record<string, unknown>;
    const variantId = toOptionalString(parsed.variantId);
    const quantity = toPositiveInteger(parsed.quantity);
    const unitPriceAmount = toNonNegativeNumber(parsed.unitPriceAmount);
    const unitPriceCurrencyCode = toOptionalCurrencyCode(
      parsed.unitPriceCurrencyCode
    );

    if (!variantId || quantity <= 0) return acc;

    acc.push({
      variantId,
      quantity,
      addedAt:
        toOptionalString(parsed.addedAt) ?? new Date().toISOString(),
      productTitle: toOptionalString(parsed.productTitle),
      productHandle: toOptionalString(parsed.productHandle),
      variantTitle: toOptionalString(parsed.variantTitle),
      productImageUrl: toOptionalString(parsed.productImageUrl),
      unitPriceAmount,
      unitPriceCurrencyCode,
    });

    return acc;
  }, []);
}

function emitCartUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(STOREFRONT_CART_UPDATED_EVENT));
}

export function readStorefrontCart(): StorefrontCartItem[] {
  if (typeof window === "undefined") return [];
  const stored = window.localStorage.getItem(STOREFRONT_CART_KEY);
  if (!stored) return [];

  try {
    return sanitizeCartItems(JSON.parse(stored));
  } catch {
    return [];
  }
}

export function writeStorefrontCart(items: StorefrontCartItem[]) {
  if (typeof window === "undefined") return;
  const sanitized = sanitizeCartItems(items);
  window.localStorage.setItem(
    STOREFRONT_CART_KEY,
    JSON.stringify(sanitized)
  );
  emitCartUpdated();
}

export function addItemToStorefrontCart(
  input: AddStorefrontCartItemInput
) {
  const variantId = toOptionalString(input.variantId);
  const quantity = toPositiveInteger(input.quantity ?? 1);

  if (!variantId || quantity <= 0) {
    return readStorefrontCart();
  }

  const items = readStorefrontCart();
  const existing = items.find((item) => item.variantId === variantId);

  if (existing) {
    existing.quantity += quantity;
    existing.productTitle =
      input.productTitle?.trim() || existing.productTitle;
    existing.productHandle =
      input.productHandle?.trim() || existing.productHandle;
    existing.variantTitle =
      input.variantTitle?.trim() || existing.variantTitle;
    existing.productImageUrl =
      input.productImageUrl?.trim() || existing.productImageUrl;
    const nextUnitPriceAmount = toNonNegativeNumber(input.unitPriceAmount);
    if (nextUnitPriceAmount != null) {
      existing.unitPriceAmount = nextUnitPriceAmount;
    }
    existing.unitPriceCurrencyCode =
      toOptionalCurrencyCode(input.unitPriceCurrencyCode) ??
      existing.unitPriceCurrencyCode;
  } else {
    items.push({
      variantId,
      quantity,
      addedAt: input.addedAt ?? new Date().toISOString(),
      productTitle: input.productTitle?.trim() || undefined,
      productHandle: input.productHandle?.trim() || undefined,
      variantTitle: input.variantTitle?.trim() || undefined,
      productImageUrl: input.productImageUrl?.trim() || undefined,
      unitPriceAmount: toNonNegativeNumber(input.unitPriceAmount),
      unitPriceCurrencyCode: toOptionalCurrencyCode(
        input.unitPriceCurrencyCode
      ),
    });
  }

  writeStorefrontCart(items);
  return items;
}

export function setStorefrontCartItemQuantity(
  variantId: string,
  quantity: number
) {
  const sanitizedVariantId = toOptionalString(variantId);
  if (!sanitizedVariantId) return readStorefrontCart();

  const nextQuantity = toPositiveInteger(quantity);
  const items = readStorefrontCart();
  const item = items.find(
    (entry) => entry.variantId === sanitizedVariantId
  );

  if (!item) return items;

  if (nextQuantity <= 0) {
    return removeStorefrontCartItem(sanitizedVariantId);
  }

  item.quantity = nextQuantity;
  writeStorefrontCart(items);
  return items;
}

export function removeStorefrontCartItem(variantId: string) {
  const sanitizedVariantId = toOptionalString(variantId);
  if (!sanitizedVariantId) return readStorefrontCart();

  const items = readStorefrontCart().filter(
    (item) => item.variantId !== sanitizedVariantId
  );

  writeStorefrontCart(items);
  return items;
}

export function getStorefrontCartItemCount(items?: StorefrontCartItem[]) {
  const cartItems = items ?? readStorefrontCart();
  return cartItems.reduce((total, item) => total + item.quantity, 0);
}

export function getStorefrontCartSubtotal(items?: StorefrontCartItem[]) {
  const cartItems = items ?? readStorefrontCart();
  return cartItems.reduce((total, item) => {
    if (item.unitPriceAmount == null) {
      return total;
    }

    return total + item.unitPriceAmount * item.quantity;
  }, 0);
}

export function subscribeToStorefrontCart(
  listener: (items: StorefrontCartItem[]) => void
) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handleCartUpdate = () => {
    listener(readStorefrontCart());
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key && event.key !== STOREFRONT_CART_KEY) return;
    handleCartUpdate();
  };

  window.addEventListener(
    STOREFRONT_CART_UPDATED_EVENT,
    handleCartUpdate
  );
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(
      STOREFRONT_CART_UPDATED_EVENT,
      handleCartUpdate
    );
    window.removeEventListener("storage", handleStorage);
  };
}
