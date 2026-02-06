import { FormEvent } from "react"

import { Product } from "../types/price-editor-types"
import { getProductCurrentPrice, getProductImageUrl } from "../utils/price-editor-utils"

type ProductsListViewProps = {
  products: Product[]
  productsCount: number
  productsPage: number
  productsQueryInput: string
  isProductsLoading: boolean
  productsError: string | null
  hasPreviousProductsPage: boolean
  hasNextProductsPage: boolean
  onProductsQueryInputChange: (value: string) => void
  onSearchSubmit: (event: FormEvent<HTMLFormElement>) => void
  onClear: () => void
  onOpenEditorForProduct: (nextProductId: string) => void
  onPreviousPage: () => void
  onNextPage: () => void
  onReload: () => void
}

const ProductsListView = ({
  products,
  productsCount,
  productsPage,
  productsQueryInput,
  isProductsLoading,
  productsError,
  hasPreviousProductsPage,
  hasNextProductsPage,
  onProductsQueryInputChange,
  onSearchSubmit,
  onClear,
  onOpenEditorForProduct,
  onPreviousPage,
  onNextPage,
  onReload,
}: ProductsListViewProps) => {
  return (
    <div className="m-6 max-w-5xl space-y-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">Egen Price Editor</h1>
        <p className="text-sm text-ui-fg-subtle">
          Select a product to edit variant-level prices.
        </p>
      </div>

      <form onSubmit={onSearchSubmit} className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={productsQueryInput}
          onChange={(event) => onProductsQueryInputChange(event.target.value)}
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
          onClick={onClear}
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
                      onClick={() => onOpenEditorForProduct(row.id)}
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
          onClick={onPreviousPage}
          disabled={!hasPreviousProductsPage || isProductsLoading}
          className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-60"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={onNextPage}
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
          onClick={onReload}
          disabled={isProductsLoading}
          className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-60"
        >
          Reload
        </button>
      </div>
    </div>
  )
}

export default ProductsListView
