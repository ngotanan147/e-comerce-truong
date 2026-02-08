"use client";

import { useEffect, useMemo, useState } from "react";

import type { StoreProduct } from "@/lib/commerce/types";
import { getVariantPriceAmount, isVariantInStock } from "@/lib/commerce/utils";
import {
  addItemToStorefrontCart,
  readStorefrontCart,
  subscribeToStorefrontCart,
  type StorefrontCartItem,
} from "@/lib/storefront-cart";
import { ProductCard } from "@/shared/components/product-card";

type HomeProductCardProps = {
  product: StoreProduct;
  currencyCode: string;
};

function isVariantInCart(
  items: StorefrontCartItem[],
  variantId: string | null | undefined
) {
  if (!variantId) return false;
  return items.some((item) => item.variantId === variantId);
}

export function HomeProductCard({
  product,
  currencyCode,
}: HomeProductCardProps) {
  const defaultVariant = useMemo(() => {
    const variants = product.variants ?? [];
    return (
      variants.find((variant) => isVariantInStock(variant)) ??
      variants[0] ??
      null
    );
  }, [product.variants]);

  const variantId = defaultVariant?.id ?? null;
  const variantTitle = defaultVariant?.title ?? undefined;
  const variantPrice = defaultVariant
    ? getVariantPriceAmount(defaultVariant, currencyCode)
    : null;
  const productImageUrl =
    product.images?.[0]?.url ?? product.thumbnail ?? undefined;

  const [isAdded, setIsAdded] = useState(() =>
    isVariantInCart(readStorefrontCart(), variantId)
  );

  useEffect(() => {
    setIsAdded(isVariantInCart(readStorefrontCart(), variantId));

    return subscribeToStorefrontCart((items) => {
      setIsAdded(isVariantInCart(items, variantId));
    });
  }, [variantId]);

  const handleAddToCart = () => {
    if (!variantId || isAdded) return;

    addItemToStorefrontCart({
      variantId,
      quantity: 1,
      productTitle: product.title,
      productHandle: product.handle,
      variantTitle,
      productImageUrl,
      unitPriceAmount: variantPrice?.amount,
      unitPriceCurrencyCode: variantPrice?.currencyCode,
    });

    setIsAdded(true);
  };

  return (
    <ProductCard
      product={product}
      currencyCode={currencyCode}
      actions={
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!variantId || isAdded}
          className="btn-primary hover-accent-glow focus-accent inline-flex w-full items-center justify-center rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:bg-[var(--surface-2)] disabled:text-[var(--text-muted)]"
        >
          {isAdded ? "Added" : "Add to cart"}
        </button>
      }
    />
  );
}
