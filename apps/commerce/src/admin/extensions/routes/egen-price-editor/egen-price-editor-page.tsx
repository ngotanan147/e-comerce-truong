import { FormEvent, useCallback, useEffect, useMemo, useState } from "react"

import {
  buildVariantUpdates,
  fetchEditorData,
  fetchProducts,
  saveVariantPrices,
} from "./api/price-editor-api"
import PriceEditorView from "./components/price-editor-view"
import ProductsListView from "./components/products-list-view"
import { usePriceEditorColumns } from "./hooks/use-price-editor-columns"
import { useRouteQueryParams } from "./hooks/use-route-query-params"
import { PRODUCTS_PAGE_SIZE } from "./state/price-editor-constants"
import { DraftValueMap, Product, Region, Store } from "./types/price-editor-types"
import { normalizeAmountInput } from "./utils/price-editor-utils"

const EgenPriceEditorPage = () => {
  const { productId, variantId, updateRouteParams } = useRouteQueryParams()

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

  const { storeCurrency, singleRegion, isMergedSingleRegion, columns } = usePriceEditorColumns({
    regions,
    store,
  })

  const activeVariants = useMemo(() => {
    const allVariants = product?.variants || []
    if (!variantId) {
      return allVariants
    }

    return allVariants.filter((variant) => variant.id === variantId)
  }, [product, variantId])

  const loadProducts = useCallback(async () => {
    if (productId) {
      return
    }

    setIsProductsLoading(true)
    setProductsError(null)

    try {
      const payload = await fetchProducts({
        productsPage,
        productsQuery,
      })

      setProducts(payload.products)
      setProductsCount(payload.count)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load products list."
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
      const payload = await fetchEditorData({ productId })

      setProduct(payload.product)
      setRegions(payload.regions)
      setStore(payload.store)
      setDraftValues(payload.draftValues)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load editor data."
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
      const updates = buildVariantUpdates({
        activeVariants,
        draftValues,
        regions,
        isMergedSingleRegion,
        singleRegion,
        storeCurrency,
      })

      await saveVariantPrices({
        productId: product.id,
        updates,
      })

      await loadEditorData()
      setSuccessMessage("Prices saved successfully.")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save prices."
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

  const handleClearSearch = () => {
    if (productsQuery === "" && productsQueryInput === "") {
      void loadProducts()
      return
    }

    setProductsQueryInput("")
    setProductsQuery("")
    setProductsPage(0)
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
      <ProductsListView
        products={products}
        productsCount={productsCount}
        productsPage={productsPage}
        productsQueryInput={productsQueryInput}
        isProductsLoading={isProductsLoading}
        productsError={productsError}
        hasPreviousProductsPage={hasPreviousProductsPage}
        hasNextProductsPage={hasNextProductsPage}
        onProductsQueryInputChange={setProductsQueryInput}
        onSearchSubmit={handleProductSearch}
        onClear={handleClearSearch}
        onOpenEditorForProduct={openEditorForProduct}
        onPreviousPage={() => setProductsPage((prev) => Math.max(prev - 1, 0))}
        onNextPage={() => setProductsPage((prev) => prev + 1)}
        onReload={() => void loadProducts()}
      />
    )
  }

  return (
    <PriceEditorView
      product={product}
      productId={productId}
      storeCurrency={storeCurrency}
      regions={regions}
      isMergedSingleRegion={isMergedSingleRegion}
      errorMessage={errorMessage}
      successMessage={successMessage}
      isLoading={isLoading}
      columns={columns}
      activeVariants={activeVariants}
      draftValues={draftValues}
      isSaving={isSaving}
      onCellChange={onCellChange}
      onSave={() => void handleSave()}
      onReload={() => void loadEditorData()}
      onBackToList={handleBackToList}
    />
  )
}

export default EgenPriceEditorPage
