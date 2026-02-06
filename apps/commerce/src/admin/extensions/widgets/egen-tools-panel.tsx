type EgenToolsPanelProps = {
  data?: {
    id?: string
  }
}

const EgenToolsPanel = ({ data }: EgenToolsPanelProps) => {
  const productId = data?.id

  return (
    <div className="rounded-lg border border-ui-border-base bg-ui-bg-base p-4">
      <h3 className="text-base font-medium">Egen Tools</h3>
      <p className="mt-2 text-sm text-ui-fg-subtle">
        Open Egen Price Editor to manage variant prices with single-region column de-duplication.
      </p>
      <div className="mt-3">
        {productId ? (
          <a
            href={`/egen-price-editor?product_id=${encodeURIComponent(productId)}`}
            className="inline-flex items-center rounded border border-ui-border-base bg-ui-bg-base px-3 py-1.5 text-sm font-medium"
          >
            Open Egen Price Editor
          </a>
        ) : (
          <span className="text-xs text-ui-fg-subtle">
            Product context unavailable for this widget instance.
          </span>
        )}
      </div>
    </div>
  )
}

export default EgenToolsPanel
