import {
  DraftValueMap,
  Product,
  ProductListResponse,
  ProductVariant,
  Region,
  Store,
  VariantBatchUpdateInput,
} from "../types/price-editor-types"
import {
  buildInitialDraftValues,
  getRegionIdFromPrice,
  getStoreCurrency,
  normalizeCurrencyCode,
  parseAmountInput,
} from "../utils/price-editor-utils"
import {
  PRODUCT_FIELDS,
  PRODUCT_LIST_FIELDS,
  PRODUCTS_PAGE_SIZE,
} from "../state/price-editor-constants"

export const fetchProducts = async ({
  productsPage,
  productsQuery,
}: {
  productsPage: number
  productsQuery: string
}) => {
  const query = new URLSearchParams({
    limit: String(PRODUCTS_PAGE_SIZE),
    offset: String(productsPage * PRODUCTS_PAGE_SIZE),
    fields: PRODUCT_LIST_FIELDS,
  })

  if (productsQuery) {
    query.set("q", productsQuery)
  }

  let response = await fetch(`/admin/products?${query.toString()}`, {
    credentials: "include",
  })

  if (!response.ok) {
    const fallbackQuery = new URLSearchParams(query)
    fallbackQuery.delete("fields")
    response = await fetch(`/admin/products?${fallbackQuery.toString()}`, {
      credentials: "include",
    })
  }

  if (!response.ok) {
    throw new Error(`Unable to load products (${response.status}).`)
  }

  const payload = (await response.json()) as ProductListResponse
  const products = payload.products || []
  const count = typeof payload.count === "number" ? payload.count : products.length

  return {
    products,
    count,
  }
}

export const fetchEditorData = async ({ productId }: { productId: string }) => {
  const [productResponse, regionsResponse, storesResponse] = await Promise.all([
    fetch(`/admin/products/${productId}?fields=${encodeURIComponent(PRODUCT_FIELDS)}`, {
      credentials: "include",
    }),
    fetch("/admin/regions?limit=9999", {
      credentials: "include",
    }),
    fetch("/admin/stores?limit=1", {
      credentials: "include",
    }),
  ])

  if (!productResponse.ok) {
    throw new Error(`Unable to load product (${productResponse.status}).`)
  }
  if (!regionsResponse.ok) {
    throw new Error(`Unable to load regions (${regionsResponse.status}).`)
  }
  if (!storesResponse.ok) {
    throw new Error(`Unable to load store (${storesResponse.status}).`)
  }

  const productPayload = (await productResponse.json()) as { product?: Product }
  const regionsPayload = (await regionsResponse.json()) as { regions?: Region[] }
  const storesPayload = (await storesResponse.json()) as { stores?: Store[] }

  const product = productPayload.product || null
  const regions = regionsPayload.regions || []
  const store = storesPayload.stores?.[0] || null

  const storeCurrency = getStoreCurrency(store)
  const draftValues = buildInitialDraftValues({
    variants: product?.variants || [],
    regions,
    storeCurrency,
  })

  return {
    product,
    regions,
    store,
    draftValues,
  }
}

export const buildVariantUpdates = ({
  activeVariants,
  draftValues,
  regions,
  isMergedSingleRegion,
  singleRegion,
  storeCurrency,
}: {
  activeVariants: ProductVariant[]
  draftValues: DraftValueMap
  regions: Region[]
  isMergedSingleRegion: boolean
  singleRegion: Region | null
  storeCurrency: string | null
}): VariantBatchUpdateInput[] => {
  const regionCurrencyById = regions.reduce<Record<string, string>>((accumulator, region) => {
    accumulator[region.id] = normalizeCurrencyCode(region.currency_code)
    return accumulator
  }, {})

  return activeVariants.map((variant) => {
    const rowValues = draftValues[variant.id] || {}
    const entries = Object.entries(rowValues).filter(([, value]) => value !== "")

    const mergedEntries =
      isMergedSingleRegion && singleRegion && storeCurrency
        ? entries
            .filter(([key]) => key === singleRegion.id)
            .flatMap(([, value]) => [
              [singleRegion.id, value] as const,
              [storeCurrency, value] as const,
            ])
        : entries

    const prices = mergedEntries
      .map(([key, rawValue]) => {
        const normalizedAmount = parseAmountInput(rawValue)
        if (Number.isNaN(normalizedAmount)) {
          throw new Error(`Invalid amount "${rawValue}" in variant "${variant.title || variant.id}".`)
        }

        if (key.startsWith("reg_")) {
          const regionId = key
          const currencyCode = regionCurrencyById[regionId]
          if (!currencyCode) {
            return null
          }

          const existingPriceId = (variant.prices || []).find(
            (price) => getRegionIdFromPrice(price) === regionId
          )?.id

          return {
            id: existingPriceId,
            currency_code: currencyCode,
            amount: normalizedAmount,
            rules: { region_id: regionId },
          }
        }

        const currencyCode = normalizeCurrencyCode(key)
        if (!currencyCode) {
          return null
        }

        const existingPriceId = (variant.prices || []).find((price) => {
          const regionId = getRegionIdFromPrice(price)
          return !regionId && normalizeCurrencyCode(price.currency_code) === currencyCode
        })?.id

        return {
          id: existingPriceId,
          currency_code: currencyCode,
          amount: normalizedAmount,
        }
      })
      .filter((entry): entry is NonNullable<typeof entry> => !!entry)

    return {
      id: variant.id,
      prices,
    }
  })
}

export const saveVariantPrices = async ({
  productId,
  updates,
}: {
  productId: string
  updates: VariantBatchUpdateInput[]
}) => {
  const response = await fetch(`/admin/products/${productId}/variants/batch`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      update: updates,
    }),
  })

  if (!response.ok) {
    const responseText = await response.text()
    throw new Error(responseText || `Unable to save prices (${response.status}).`)
  }
}
