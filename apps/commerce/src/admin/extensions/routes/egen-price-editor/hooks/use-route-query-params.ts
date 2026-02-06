import { useCallback, useEffect, useState } from "react"

import { readQueryParams } from "../utils/price-editor-utils"

export const useRouteQueryParams = () => {
  const initialQueryParams = readQueryParams()

  const [productId, setProductId] = useState(initialQueryParams.productId)
  const [variantId, setVariantId] = useState(initialQueryParams.variantId)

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

  return {
    productId,
    variantId,
    updateRouteParams,
  }
}
