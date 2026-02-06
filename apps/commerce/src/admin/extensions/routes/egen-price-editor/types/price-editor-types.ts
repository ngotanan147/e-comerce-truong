export type PriceRule = {
  region_id?: string
}

export type VariantPrice = {
  id?: string
  currency_code?: string
  amount?: number
  rules?: PriceRule | null
}

export type ProductVariant = {
  id: string
  title?: string
  prices?: VariantPrice[] | null
}

export type ProductImage = {
  url?: string
}

export type Product = {
  id: string
  title?: string
  thumbnail?: string | null
  images?: ProductImage[] | null
  variants?: ProductVariant[] | null
}

export type ProductListResponse = {
  products?: Product[]
  count?: number
}

export type Region = {
  id: string
  name: string
  currency_code: string
}

export type StoreCurrency = {
  currency_code: string
  is_default?: boolean
}

export type Store = {
  id: string
  supported_currencies?: StoreCurrency[]
}

export type Column =
  | { key: string; label: string; kind: "currency"; currencyCode: string }
  | { key: string; label: string; kind: "region"; regionId: string; currencyCode: string }

export type DraftValueMap = Record<string, Record<string, string>>

export type QueryParams = {
  productId: string
  variantId: string
}

export type VariantBatchPriceInput = {
  id?: string
  currency_code: string
  amount: number
  rules?: PriceRule
}

export type VariantBatchUpdateInput = {
  id: string
  prices: VariantBatchPriceInput[]
}
