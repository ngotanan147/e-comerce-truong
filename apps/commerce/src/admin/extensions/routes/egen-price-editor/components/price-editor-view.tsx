import {
  Column,
  DraftValueMap,
  Product,
  ProductVariant,
  Region,
} from "../types/price-editor-types"

type PriceEditorViewProps = {
  product: Product | null
  productId: string
  storeCurrency: string | null
  regions: Region[]
  isMergedSingleRegion: boolean
  errorMessage: string | null
  successMessage: string | null
  isLoading: boolean
  columns: Column[]
  activeVariants: ProductVariant[]
  draftValues: DraftValueMap
  isSaving: boolean
  onCellChange: (variantKey: string, columnKey: string, value: string) => void
  onSave: () => void
  onReload: () => void
  onBackToList: () => void
}

const PriceEditorView = ({
  product,
  productId,
  storeCurrency,
  regions,
  isMergedSingleRegion,
  errorMessage,
  successMessage,
  isLoading,
  columns,
  activeVariants,
  draftValues,
  isSaving,
  onCellChange,
  onSave,
  onReload,
  onBackToList,
}: PriceEditorViewProps) => {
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
          onClick={onSave}
          disabled={isLoading || isSaving || activeVariants.length === 0}
          className="inline-flex items-center rounded bg-ui-bg-interactive px-3 py-1.5 text-sm font-medium text-ui-fg-on-color disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save prices"}
        </button>

        <button
          type="button"
          onClick={onReload}
          disabled={isLoading || isSaving}
          className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
        >
          Reload
        </button>

        <button
          type="button"
          onClick={onBackToList}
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

export default PriceEditorView
