import { useMemo } from "react"

import { Column, Region, Store } from "../types/price-editor-types"
import { getStoreCurrency, normalizeCurrencyCode } from "../utils/price-editor-utils"

export const usePriceEditorColumns = ({
  regions,
  store,
}: {
  regions: Region[]
  store: Store | null
}) => {
  const storeCurrency = useMemo(() => getStoreCurrency(store), [store])
  const singleRegion = regions.length === 1 ? regions[0] : null
  const isMergedSingleRegion =
    !!singleRegion &&
    !!storeCurrency &&
    normalizeCurrencyCode(singleRegion.currency_code) === normalizeCurrencyCode(storeCurrency)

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

  return {
    storeCurrency,
    singleRegion,
    isMergedSingleRegion,
    columns,
  }
}
