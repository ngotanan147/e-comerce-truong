import {
  DraftValueMap,
  PriceRule,
  Product,
  ProductVariant,
  QueryParams,
  Region,
  Store,
  VariantPrice,
} from "../types/price-editor-types"

export const normalizeCurrencyCode = (code?: string | null) => (code || "").toLowerCase()

export const formatAmountWithCommas = (rawValue: number | string) => {
  const normalized = String(rawValue).trim().replace(/,/g, "")
  if (!normalized) {
    return ""
  }

  const match = normalized.match(/^(-?)(\d*)(?:\.(\d*))?$/)
  if (!match) {
    return String(rawValue)
  }

  const [, sign, integerPartRaw, decimalPart] = match
  const integerPart = integerPartRaw || "0"
  const groupedIntegerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",")

  return decimalPart !== undefined
    ? `${sign}${groupedIntegerPart}.${decimalPart}`
    : `${sign}${groupedIntegerPart}`
}

export const normalizeAmountInput = (value: string) => {
  const compactValue = value.replace(/\s+/g, "").replace(/,/g, "")
  if (!compactValue) {
    return ""
  }

  if (compactValue === "-") {
    return compactValue
  }

  const sign = compactValue.startsWith("-") ? "-" : ""
  const unsignedValue = compactValue.replace(/-/g, "")
  const [integerPartRaw, ...decimalParts] = unsignedValue.split(".")
  const integerPart = integerPartRaw.replace(/[^\d]/g, "")
  const decimalPart = decimalParts.join("").replace(/[^\d]/g, "")

  if (!integerPart && !decimalPart) {
    return sign
  }

  const normalizedNumber = decimalParts.length
    ? `${sign}${integerPart}.${decimalPart}`
    : `${sign}${integerPart}`

  return formatAmountWithCommas(normalizedNumber)
}

export const parseAmountInput = (value: string) => Number(value.replace(/,/g, ""))

export const getRegionIdFromPrice = (price: VariantPrice): string | null => {
  if (!price.rules || typeof price.rules !== "object") {
    return null
  }

  const regionId = (price.rules as PriceRule).region_id
  return typeof regionId === "string" && regionId.length > 0 ? regionId : null
}

export const getStoreCurrency = (store: Store | null) => {
  if (!store?.supported_currencies?.length) {
    return null
  }

  const defaultCurrency = store.supported_currencies.find((currency) => currency.is_default)

  return normalizeCurrencyCode(
    defaultCurrency?.currency_code || store.supported_currencies[0]?.currency_code
  )
}

export const getProductImageUrl = (product: Product) => {
  if (product.thumbnail) {
    return product.thumbnail
  }

  const firstImage = (product.images || []).find(
    (image) => typeof image.url === "string" && image.url.length > 0
  )

  return firstImage?.url || ""
}

export const getProductCurrentPrice = (product: Product) => {
  const uniquePrices = new Set<string>()

  for (const variant of product.variants || []) {
    for (const price of variant.prices || []) {
      if (typeof price.amount !== "number") {
        continue
      }

      const currencyCode = normalizeCurrencyCode(price.currency_code)
      if (!currencyCode) {
        continue
      }

      const regionId = getRegionIdFromPrice(price)
      const scopeLabel = regionId ? ` (${regionId})` : ""
      uniquePrices.add(
        `${formatAmountWithCommas(price.amount)} ${currencyCode.toUpperCase()}${scopeLabel}`
      )
    }
  }

  if (uniquePrices.size === 0) {
    return "No prices"
  }

  return Array.from(uniquePrices).join(", ")
}

export const buildInitialDraftValues = ({
  variants,
  regions,
  storeCurrency,
}: {
  variants: ProductVariant[]
  regions: Region[]
  storeCurrency: string | null
}) => {
  const initial: DraftValueMap = {}
  const singleRegion = regions.length === 1 ? regions[0] : null
  const isMergedSingleRegion =
    !!singleRegion &&
    !!storeCurrency &&
    normalizeCurrencyCode(singleRegion.currency_code) === normalizeCurrencyCode(storeCurrency)

  for (const variant of variants) {
    const row: Record<string, string> = {}

    for (const price of variant.prices || []) {
      if (typeof price.amount !== "number") {
        continue
      }

      const regionId = getRegionIdFromPrice(price)
      if (regionId) {
        row[regionId] = formatAmountWithCommas(price.amount)
        continue
      }

      const currencyCode = normalizeCurrencyCode(price.currency_code)
      if (currencyCode) {
        row[currencyCode] = formatAmountWithCommas(price.amount)
      }
    }

    if (isMergedSingleRegion && singleRegion) {
      const regionValue = row[singleRegion.id]
      const currencyValue = storeCurrency ? row[storeCurrency] : undefined
      if ((regionValue === undefined || regionValue === "") && currencyValue) {
        row[singleRegion.id] = currencyValue
      }
    }

    initial[variant.id] = row
  }

  return initial
}

export const readQueryParams = (): QueryParams => {
  if (typeof window === "undefined") {
    return {
      productId: "",
      variantId: "",
    }
  }

  const searchParams = new URLSearchParams(window.location.search)

  return {
    productId: searchParams.get("product_id")?.trim() || "",
    variantId: searchParams.get("variant_id")?.trim() || "",
  }
}
