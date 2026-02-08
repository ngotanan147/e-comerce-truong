export type StoreRegion = {
  id: string;
  name?: string | null;
  currency_code?: string | null;
  countries?:
    | {
        iso_2?: string | null;
      }[]
    | null;
};

export type StoreImage = {
  id?: string;
  url: string;
  alt?: string | null;
};

export type StoreProductCategory = {
  id: string;
  name: string;
  handle?: string | null;
};

export type StoreProductOptionValue = {
  id?: string;
  value: string;
};

export type StoreProductOption = {
  id: string;
  title: string;
  values?: StoreProductOptionValue[] | null;
};

export type StoreProductVariantOption = {
  id?: string;
  value: string;
  option_id?: string;
  option?: {
    id?: string;
    title?: string | null;
  } | null;
};

export type StoreCalculatedPrice = {
  calculated_amount?: number | null;
  calculated_price?: number | null;
  original_amount?: number | null;
  amount?: number | null;
  currency_code?: string | null;
};

export type StoreProductVariant = {
  id: string;
  title?: string | null;
  options?: StoreProductVariantOption[] | null;
  calculated_price?: StoreCalculatedPrice | number | null;
  inventory_quantity?: number | null;
  manage_inventory?: boolean | null;
  allow_backorder?: boolean | null;
};

export type StoreProduct = {
  id: string;
  title: string;
  handle: string;
  description?: string | null;
  thumbnail?: string | null;
  images?: StoreImage[] | null;
  options?: StoreProductOption[] | null;
  variants?: StoreProductVariant[] | null;
  categories?: StoreProductCategory[] | null;
  created_at?: string | null;
};

export type StoreListResponse<T> = {
  count?: number | null;
  offset?: number | null;
  limit?: number | null;
} & Record<string, T[]>;

export type StoreCustomer = {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
};

export type StoreCustomerResponse = {
  customer: StoreCustomer;
};
