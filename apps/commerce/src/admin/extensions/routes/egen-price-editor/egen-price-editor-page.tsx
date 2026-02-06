import { FormEvent, useCallback, useEffect, useMemo, useState } from "react"

type PriceRule = {
  region_id?: string
}

type VariantPrice = {
  id?: string
  currency_code?: string
  amount?: number
  rules?: PriceRule | null
}

type ProductVariant = {
  id: string
  title?: string
  prices?: VariantPrice[] | null
}

type ProductImage = {
  url?: string
}

type Product = {
  id: string
  title?: string
  thumbnail?: string | null
  images?: ProductImage[] | null
  variants?: ProductVariant[] | null
}

type ProductListResponse = {
  products?: Product[]
  count?: number
}

type Region = {
  id: string
  name: string
  currency_code: string
}

type StoreCurrency = {
  currency_code: string
  is_default?: boolean
}

type Store = {
  id: string
  supported_currencies?: StoreCurrency[]
}

type Column =
  | { key: string; label: string; kind: "currency"; currencyCode: string }
  | { key: string; label: string; kind: "region"; regionId: string; currencyCode: string }

type DraftValueMap = Record<string, Record<string, string>>

const PRODUCT_FIELDS = "-type,-collection,-options,-tags,-images,-sales_channels"
const PRODUCT_LIST_FIELDS =
  "id,title,thumbnail,images.url,variants.id,variants.prices.amount,variants.prices.currency_code,variants.prices.rules"
const PRODUCTS_PAGE_SIZE = 20

const normalizeCurrencyCode = (code?: string | null) => (code || "").toLowerCase()

const formatAmountWithCommas = (rawValue: number | string) => {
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

const normalizeAmountInput = (value: string) => {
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

const parseAmountInput = (value: string) => Number(value.replace(/,/g, ""))

const getRegionIdFromPrice = (price: VariantPrice): string | null => {
  if (!price.rules || typeof price.rules !== "object") {
    return null
  }

  const regionId = (price.rules as PriceRule).region_id
  return typeof regionId === "string" && regionId.length > 0 ? regionId : null
}

const getStoreCurrency = (store: Store | null) => {
  if (!store?.supported_currencies?.length) {
    return null
  }

  const defaultCurrency = store.supported_currencies.find((currency) => currency.is_default)

  return normalizeCurrencyCode(
    defaultCurrency?.currency_code || store.supported_currencies[0]?.currency_code
  )
}

const getProductImageUrl = (product: Product) => {
  if (product.thumbnail) {
    return product.thumbnail
  }

  const firstImage = (product.images || []).find(
    (image) => typeof image.url === "string" && image.url.length > 0
  )

  return firstImage?.url || ""
}

const getProductCurrentPrice = (product: Product) => {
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

const buildInitialDraftValues = ({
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

const readQueryParams = () => {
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

const EgenPriceEditorPage = () => {
  const initialQueryParams = readQueryParams()

  const [productId, setProductId] = useState(initialQueryParams.productId)
  const [variantId, setVariantId] = useState(initialQueryParams.variantId)

  const [products, setProducts] = useState<Product[]>([])
  const [productsCount, setProductsCount] = useState(0)
  const [productsPage, setProductsPage] = useState(0)
  const [productsQuery, setProductsQuery] = useState("")
  const [productsQueryInput, setProductsQueryInput] = useState("")
  const [isProductsLoading, setIsProductsLoading] = useState(false)
  const [productsError, setProductsError] = useState<string | null>(null)

  const [product, setProduct] = useState<Product | null>(null)
  const [regions, setRegions] = useState<Region[]>([])
  const [store, setStore] = useState<Store | null>(null)
  const [draftValues, setDraftValues] = useState<DraftValueMap>({})
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const updateRouteParams = useCallback(
    ({
      nextProductId,
      nextVariantId,
    }: {
      nextProductId?: string | null
      nextVariantId?: string | null
    }) => {
      const resolvedProductId =
        nextProductId === undefined ? productId : (nextProductId || "").trim()
      const resolvedVariantId =
        nextVariantId === undefined ? variantId : (nextVariantId || "").trim()

      setProductId(resolvedProductId)
      setVariantId(resolvedVariantId)

      if (typeof window === "undefined") {
        return
      }

      const url = new URL(window.location.href)

      if (resolvedProductId) {
        url.searchParams.set("product_id", resolvedProductId)
      } else {
        url.searchParams.delete("product_id")
      }

      if (resolvedVariantId) {
        url.searchParams.set("variant_id", resolvedVariantId)
      } else {
        url.searchParams.delete("variant_id")
      }

      window.history.pushState({}, "", `${url.pathname}${url.search}`)
    },
    [productId, variantId]
  )

  useEffect(() => {
    if (typeof window === "undefined") {
      return
    }

    const handlePopState = () => {
      const next = readQueryParams()
      setProductId(next.productId)
      setVariantId(next.variantId)
    }

    window.addEventListener("popstate", handlePopState)

    return () => {
      window.removeEventListener("popstate", handlePopState)
    }
  }, [])

  const storeCurrency = useMemo(() => getStoreCurrency(store), [store])
  const singleRegion = regions.length === 1 ? regions[0] : null
  const isMergedSingleRegion =
    !!singleRegion &&
    !!storeCurrency &&
    normalizeCurrencyCode(singleRegion.currency_code) === normalizeCurrencyCode(storeCurrency)

  const activeVariants = useMemo(() => {
    const allVariants = product?.variants || []
    if (!variantId) {
      return allVariants
    }

    return allVariants.filter((variant) => variant.id === variantId)
  }, [product, variantId])

  const columns = useMemo<Column[]>(() => {
    if (isMergedSingleRegion && singleRegion) {
      return [
        {
          key: singleRegion.id,
          label: singleRegion.name,
          kind: "region",
          regionId: singleRegion.id,
          currencyCode: normalizeCurrencyCode(singleRegion.currency_code),
        },
      ]
    }

    const currencyColumns: Column[] = (store?.supported_currencies || [])
      .map((currency) => normalizeCurrencyCode(currency.currency_code))
      .filter(
        (currencyCode, index, list) =>
          currencyCode.length > 0 && list.indexOf(currencyCode) === index
      )
      .map((currencyCode) => ({
        key: currencyCode,
        label: currencyCode.toUpperCase(),
        kind: "currency" as const,
        currencyCode,
      }))

    const regionColumns: Column[] = regions.map((region) => ({
      key: region.id,
      label: region.name,
      kind: "region" as const,
      regionId: region.id,
      currencyCode: normalizeCurrencyCode(region.currency_code),
    }))

    return [...currencyColumns, ...regionColumns]
  }, [isMergedSingleRegion, regions, singleRegion, store?.supported_currencies])

  const loadProducts = useCallback(async () => {
    if (productId) {
      return
    }

    setIsProductsLoading(true)
    setProductsError(null)

    try {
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
      const nextProducts = payload.products || []
      const nextCount = typeof payload.count === "number" ? payload.count : nextProducts.length

      setProducts(nextProducts)
      setProductsCount(nextCount)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load products list."
      setProductsError(message)
    } finally {
      setIsProductsLoading(false)
    }
  }, [productId, productsPage, productsQuery])

  const loadEditorData = useCallback(async () => {
    if (!productId) {
      return
    }

    setIsLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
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

      const nextProduct = productPayload.product || null
      const nextRegions = regionsPayload.regions || []
      const nextStore = storesPayload.stores?.[0] || null

      setProduct(nextProduct)
      setRegions(nextRegions)
      setStore(nextStore)

      const nextStoreCurrency = getStoreCurrency(nextStore)
      const initialValues = buildInitialDraftValues({
        variants: nextProduct?.variants || [],
        regions: nextRegions,
        storeCurrency: nextStoreCurrency,
      })
      setDraftValues(initialValues)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load editor data."
      setErrorMessage(message)
    } finally {
      setIsLoading(false)
    }
  }, [productId])

  useEffect(() => {
    if (!productId) {
      void loadProducts()
      return
    }

    void loadEditorData()
  }, [loadEditorData, loadProducts, productId])

  const onCellChange = (variantKey: string, columnKey: string, value: string) => {
    setDraftValues((prev) => ({
      ...prev,
      [variantKey]: {
        ...(prev[variantKey] || {}),
        [columnKey]: normalizeAmountInput(value),
      },
    }))
  }

  const handleSave = async () => {
    if (!product?.id) {
      return
    }

    setIsSaving(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const regionCurrencyById = regions.reduce<Record<string, string>>((accumulator, region) => {
        accumulator[region.id] = normalizeCurrencyCode(region.currency_code)
        return accumulator
      }, {})

      const updates = activeVariants.map((variant) => {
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

      const response = await fetch(`/admin/products/${product.id}/variants/batch`, {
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
        throw new Error(
          responseText || `Unable to save prices (${response.status}).`
        )
      }

      await loadEditorData()
      setSuccessMessage("Prices saved successfully.")
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to save prices."
      setErrorMessage(message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleProductSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextQuery = productsQueryInput.trim()
    if (nextQuery === productsQuery && productsPage === 0) {
      void loadProducts()
      return
    }

    setProductsPage(0)
    setProductsQuery(nextQuery)
  }

  const openEditorForProduct = (nextProductId: string) => {
    setErrorMessage(null)
    setSuccessMessage(null)
    updateRouteParams({
      nextProductId,
      nextVariantId: null,
    })
  }

  const handleBackToList = () => {
    setProduct(null)
    setRegions([])
    setStore(null)
    setDraftValues({})
    setErrorMessage(null)
    setSuccessMessage(null)

    updateRouteParams({
      nextProductId: null,
      nextVariantId: null,
    })
  }

  const hasPreviousProductsPage = productsPage > 0
  const hasNextProductsPage = (productsPage + 1) * PRODUCTS_PAGE_SIZE < productsCount

  if (!productId) {
    return (
      <div className="m-6 max-w-5xl space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Egen Price Editor</h1>
          <p className="text-sm text-ui-fg-subtle">
            Select a product to edit variant-level prices.
          </p>
        </div>

        <form onSubmit={handleProductSearch} className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={productsQueryInput}
            onChange={(event) => setProductsQueryInput(event.target.value)}
            placeholder="Search products"
            className="w-full max-w-sm rounded border border-ui-border-base bg-ui-bg-field px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center rounded bg-ui-bg-interactive px-3 py-1.5 text-sm font-medium text-ui-fg-on-color"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => {
              if (productsQuery === "" && productsQueryInput === "") {
                void loadProducts()
                return
              }

              setProductsQueryInput("")
              setProductsQuery("")
              setProductsPage(0)
            }}
            className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-sm font-medium"
          >
            Clear
          </button>
        </form>

        {productsError && (
          <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {productsError}
          </div>
        )}

        {isProductsLoading ? (
          <div className="rounded border border-ui-border-base bg-ui-bg-base px-3 py-6 text-sm text-ui-fg-subtle">
            Loading products...
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-ui-border-base bg-ui-bg-base">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="whitespace-nowrap border-b border-ui-border-base px-3 py-2 text-left font-medium">
                    Image
                  </th>
                  <th className="whitespace-nowrap border-b border-ui-border-base px-3 py-2 text-left font-medium">
                    Product
                  </th>
                  <th className="whitespace-nowrap border-b border-ui-border-base px-3 py-2 text-left font-medium">
                    Current price
                  </th>
                  <th className="whitespace-nowrap border-b border-ui-border-base px-3 py-2 text-left font-medium">
                    Product ID
                  </th>
                  <th className="whitespace-nowrap border-b border-ui-border-base px-3 py-2 text-left font-medium">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-4 text-sm text-ui-fg-subtle">
                      No products found.
                    </td>
                  </tr>
                )}
                {products.map((row) => (
                  <tr key={row.id} className="border-b border-ui-border-base last:border-b-0">
                    <td className="px-3 py-2">
                      {getProductImageUrl(row) ? (
                        <img
                          src={getProductImageUrl(row)}
                          alt={row.title || row.id}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded border border-ui-border-base text-xs text-ui-fg-subtle">
                          N/A
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-ui-fg-base">{row.title || "Untitled product"}</td>
                    <td className="px-3 py-2 text-ui-fg-subtle">{getProductCurrentPrice(row)}</td>
                    <td className="px-3 py-2 font-mono text-xs text-ui-fg-subtle">{row.id}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => openEditorForProduct(row.id)}
                        className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-sm font-medium"
                      >
                        Edit prices
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => setProductsPage((prev) => Math.max(prev - 1, 0))}
            disabled={!hasPreviousProductsPage || isProductsLoading}
            className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-60"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setProductsPage((prev) => prev + 1)}
            disabled={!hasNextProductsPage || isProductsLoading}
            className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-60"
          >
            Next
          </button>
          <span className="text-ui-fg-subtle">
            Page {productsCount === 0 ? 0 : productsPage + 1} | {productsCount} product(s)
          </span>
          <button
            type="button"
            onClick={() => void loadProducts()}
            disabled={isProductsLoading}
            className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-60"
          >
            Reload
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="m-6 space-y-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Egen Price Editor</h1>
        <p className="text-sm text-ui-fg-subtle">
          Product: <span className="font-medium text-ui-fg-base">{product?.title || productId}</span>
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <span className="rounded border border-ui-border-base bg-ui-bg-base px-2 py-1">
          Store currency: {(storeCurrency || "unknown").toUpperCase()}
        </span>
        <span className="rounded border border-ui-border-base bg-ui-bg-base px-2 py-1">
          Regions: {regions.length}
        </span>
        <span className="rounded border border-ui-border-base bg-ui-bg-base px-2 py-1">
          Mode: {isMergedSingleRegion ? "Merged single-region" : "Standard"}
        </span>
      </div>

      {errorMessage && (
        <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {isLoading ? (
        <div className="rounded border border-ui-border-base bg-ui-bg-base px-3 py-6 text-sm text-ui-fg-subtle">
          Loading pricing data...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-ui-border-base bg-ui-bg-base">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="whitespace-nowrap border-b border-ui-border-base px-3 py-2 text-left font-medium">
                  Variant
                </th>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className="whitespace-nowrap border-b border-ui-border-base px-3 py-2 text-left font-medium"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeVariants.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="px-3 py-4 text-sm text-ui-fg-subtle"
                  >
                    No variants available for this selection.
                  </td>
                </tr>
              )}
              {activeVariants.map((variant) => (
                <tr key={variant.id} className="border-b border-ui-border-base last:border-b-0">
                  <td className="whitespace-nowrap px-3 py-2 text-ui-fg-base">
                    {variant.title || variant.id}
                  </td>
                  {columns.map((column) => (
                    <td key={column.key} className="px-3 py-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={draftValues[variant.id]?.[column.key] || ""}
                        onChange={(event) => onCellChange(variant.id, column.key, event.target.value)}
                        className="w-32 rounded border border-ui-border-base bg-ui-bg-field px-2 py-1 text-sm"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={isLoading || isSaving || activeVariants.length === 0}
          className="inline-flex items-center rounded bg-ui-bg-interactive px-3 py-1.5 text-sm font-medium text-ui-fg-on-color disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save prices"}
        </button>

        <button
          type="button"
          onClick={() => void loadEditorData()}
          disabled={isLoading || isSaving}
          className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
        >
          Reload
        </button>

        <button
          type="button"
          onClick={handleBackToList}
          className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-sm font-medium"
        >
          Back to list
        </button>

        <a
          href={product?.id ? `/products/${product.id}` : "/products"}
          className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-sm font-medium"
        >
          Back to product
        </a>
      </div>
    </div>
  )
}

export default EgenPriceEditorPage
