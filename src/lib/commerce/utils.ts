import type {
  StoreCalculatedPrice,
  StoreProduct,
  StoreProductOption,
  StoreProductVariant,
  StoreProductVariantOption,
  StoreVariantPrice,
} from "./types";

type PriceAmount = {
  amount: number;
  currencyCode: string;
};

export function normalizeHandle(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

export function isVariantInStock(variant?: StoreProductVariant | null) {
  if (!variant) return false;
  if (variant.manage_inventory === false) return true;
  if (variant.allow_backorder) return true;
  return (variant.inventory_quantity ?? 0) > 0;
}

function getVariantOptionTitle(
  variantOption: StoreProductVariantOption,
  productOptions: StoreProductOption[]
) {
  if (variantOption.option?.title) {
    return variantOption.option.title;
  }

  if (variantOption.option_id) {
    const match = productOptions.find(
      (option) => option.id === variantOption.option_id
    );
    return match?.title ?? null;
  }

  return null;
}

export function getVariantOptionsMap(
  variant: StoreProductVariant,
  productOptions: StoreProductOption[]
) {
  const map: Record<string, string> = {};
  (variant.options ?? []).forEach((variantOption) => {
    const title = getVariantOptionTitle(variantOption, productOptions);
    if (!title) return;
    map[title] = variantOption.value;
  });
  return map;
}

export function getOptionValues(
  product: StoreProduct,
  option: StoreProductOption
) {
  if (option.values?.length) {
    return option.values.map((value) => value.value);
  }

  const values = new Set<string>();
  (product.variants ?? []).forEach((variant) => {
    const optionsMap = getVariantOptionsMap(variant, product.options ?? []);
    const value = optionsMap[option.title];
    if (value) values.add(value);
  });

  return Array.from(values);
}

export function getSelectedVariant(
  product: StoreProduct,
  selections: Record<string, string | undefined>
) {
  const options = product.options ?? [];
  if (!options.length) return product.variants?.[0] ?? null;

  const hasAllSelections = options.every(
    (option) => selections[option.title]
  );

  if (!hasAllSelections) return null;

  return (
    product.variants ?? []
  ).find((variant) => {
    const optionsMap = getVariantOptionsMap(variant, options);
    return options.every(
      (option) => optionsMap[option.title] === selections[option.title]
    );
  }) ?? null;
}

export function isOptionValueAvailable(
  product: StoreProduct,
  optionTitle: string,
  value: string,
  selections: Record<string, string | undefined>
) {
  const options = product.options ?? [];
  return (product.variants ?? []).some((variant) => {
    const optionsMap = getVariantOptionsMap(variant, options);
    if (optionsMap[optionTitle] !== value) return false;

    for (const [selectedTitle, selectedValue] of Object.entries(selections)) {
      if (!selectedValue || selectedTitle === optionTitle) continue;
      if (optionsMap[selectedTitle] !== selectedValue) return false;
    }

    return isVariantInStock(variant);
  });
}

function extractCalculatedPrice(
  calculatedPrice?: StoreCalculatedPrice | number | string | null
): { amount: number; currencyCode?: string | null } | null {
  if (typeof calculatedPrice === "number" && Number.isFinite(calculatedPrice)) {
    return { amount: calculatedPrice };
  }

  if (
    typeof calculatedPrice === "string" &&
    calculatedPrice.trim()
  ) {
    const parsed = Number(calculatedPrice);
    if (Number.isFinite(parsed)) {
      return { amount: parsed };
    }
  }

  if (typeof calculatedPrice !== "object" || calculatedPrice === null) {
    return null;
  }

  const rawAmount =
    calculatedPrice.calculated_amount ??
    calculatedPrice.calculated_price ??
    calculatedPrice.amount ??
    calculatedPrice.original_amount;

  if (rawAmount == null) return null;

  const amount =
    typeof rawAmount === "number"
      ? rawAmount
      : Number(String(rawAmount).trim());

  if (!Number.isFinite(amount)) return null;

  return { amount, currencyCode: calculatedPrice.currency_code };
}

function extractVariantPrice(
  prices: StoreVariantPrice[] | null | undefined,
  fallbackCurrency: string
) {
  if (!prices?.length) {
    return null;
  }

  const fallback = fallbackCurrency.trim().toLowerCase();
  const validPrices = prices
    .map((price) => {
      const rawAmount = price.amount;
      if (rawAmount == null) {
        return null;
      }

      const amount =
        typeof rawAmount === "number"
          ? rawAmount
          : Number(String(rawAmount).trim());
      if (!Number.isFinite(amount)) {
        return null;
      }

      const currencyCode =
        typeof price.currency_code === "string" &&
        price.currency_code.trim()
          ? price.currency_code
          : null;

      return { amount, currencyCode };
    })
    .filter(
      (price): price is { amount: number; currencyCode: string | null } =>
        Boolean(price)
    );

  if (!validPrices.length) {
    return null;
  }

  const matchingCurrency = validPrices.find(
    (price) => (price.currencyCode ?? "").toLowerCase() === fallback
  );
  if (matchingCurrency) {
    return matchingCurrency;
  }

  return validPrices[0];
}

export function getVariantPriceAmount(
  variant: StoreProductVariant,
  fallbackCurrency: string
): PriceAmount | null {
  const extracted =
    extractCalculatedPrice(variant.calculated_price) ??
    extractVariantPrice(variant.prices, fallbackCurrency);

  if (!extracted) return null;

  return {
    amount: extracted.amount,
    currencyCode: (extracted.currencyCode ?? fallbackCurrency).toUpperCase(),
  };
}

export function getProductMinPrice(
  product: StoreProduct,
  fallbackCurrency: string
): PriceAmount | null {
  const prices = (product.variants ?? [])
    .map((variant) => getVariantPriceAmount(variant, fallbackCurrency))
    .filter((value): value is PriceAmount => Boolean(value));

  if (!prices.length) return null;

  const min = prices.reduce((acc, current) =>
    current.amount < acc.amount ? current : acc
  );

  return min;
}

export function formatPrice(price: PriceAmount | null) {
  if (!price) return "Price unavailable";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price.currencyCode,
    maximumFractionDigits: 0,
  }).format(price.amount);
}

export function sortProducts(
  products: StoreProduct[],
  sortKey: "newest" | "price",
  currencyCode: string
) {
  const copy = [...products];

  if (sortKey === "price") {
    copy.sort((a, b) => {
      const priceA = getProductMinPrice(a, currencyCode)?.amount ?? Infinity;
      const priceB = getProductMinPrice(b, currencyCode)?.amount ?? Infinity;
      if (priceA === priceB) {
        return a.title.localeCompare(b.title);
      }
      return priceA - priceB;
    });
    return copy;
  }

  copy.sort((a, b) => {
    const timeA = a.created_at ? Date.parse(a.created_at) : 0;
    const timeB = b.created_at ? Date.parse(b.created_at) : 0;
    if (timeA === timeB) {
      return a.title.localeCompare(b.title);
    }
    return timeB - timeA;
  });

  return copy;
}

export function filterProductsByQuery(
  products: StoreProduct[],
  query: string
) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  return products.filter((product) => {
    const title = product.title.toLowerCase();
    const handle = product.handle.toLowerCase();
    return title.includes(normalized) || handle.includes(normalized);
  });
}
