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
  calculated_amount?: number | string | null;
  calculated_price?: number | string | null;
  original_amount?: number | string | null;
  amount?: number | string | null;
  currency_code?: string | null;
};

export type StoreVariantPrice = {
  amount?: number | string | null;
  currency_code?: string | null;
  min_quantity?: number | null;
  max_quantity?: number | null;
};

export type StoreProductVariant = {
  id: string;
  title?: string | null;
  options?: StoreProductVariantOption[] | null;
  calculated_price?: StoreCalculatedPrice | number | null;
  prices?: StoreVariantPrice[] | null;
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

export type StoreCartAddress = {
  first_name?: string;
  last_name?: string;
  phone?: string;
  company?: string;
  address_1?: string;
  address_2?: string;
  city?: string;
  country_code?: string;
  province?: string;
  postal_code?: string;
};

export type StoreCreateCartInput = {
  region_id: string;
  sales_channel_id?: string;
  email?: string;
  shipping_address?: StoreCartAddress;
  billing_address?: StoreCartAddress;
};

export type StoreCreateCartResponse = {
  cart: {
    id: string;
    region_id?: string;
  };
};

export type StoreCreateCartLineItemInput = {
  variant_id: string;
  quantity: number;
};

export type StoreShippingOption = {
  id: string;
  name?: string;
};

export type StoreShippingOptionListResponse = {
  shipping_options: StoreShippingOption[];
};

export type StorePaymentProvider = {
  id: string;
  is_enabled?: boolean;
};

export type StorePaymentProviderListResponse = {
  payment_providers: StorePaymentProvider[];
};

export type StoreCreatePaymentCollectionResponse = {
  payment_collection: {
    id: string;
  };
};

export type StoreCompleteCartResponse =
  | {
      type: "order";
      order: {
        id: string;
      };
    }
  | {
      type: "cart";
      cart: {
        id: string;
      };
      error: {
        message?: string;
        name?: string;
        type?: string;
      };
    };
