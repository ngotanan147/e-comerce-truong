"use client";

import { useState } from "react";
import { addItemToStorefrontCart } from "@/lib/storefront-cart";

type AddToCartButtonProps = {
  variantId?: string | null;
  productTitle?: string;
  productHandle?: string;
  variantTitle?: string | null;
  productImageUrl?: string;
  unitPriceAmount?: number;
  unitPriceCurrencyCode?: string;
  disabled?: boolean;
};
export function AddToCartButton({
  variantId,
  productTitle,
  productHandle,
  variantTitle,
  productImageUrl,
  unitPriceAmount,
  unitPriceCurrencyCode,
  disabled,
}: AddToCartButtonProps) {
  const [status, setStatus] = useState<"idle" | "added" | "error">("idle");

  const handleAdd = () => {
    if (!variantId) return;

    try {
      addItemToStorefrontCart({
        variantId,
        quantity: 1,
        productTitle,
        productHandle,
        variantTitle: variantTitle ?? undefined,
        productImageUrl,
        unitPriceAmount,
        unitPriceCurrencyCode,
      });
      setStatus("added");
      window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
      window.setTimeout(() => setStatus("idle"), 2000);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleAdd}
        disabled={disabled}
        className="btn-primary hover-accent-glow focus-accent inline-flex items-center justify-center rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:bg-[var(--surface-2)] disabled:text-[var(--text-muted)]"
      >
        Add to cart
      </button>
      {status === "added" ? (
        <p className="text-xs text-emerald-600">Added to cart.</p>
      ) : null}
      {status === "error" ? (
        <p className="text-xs text-rose-500">Could not update cart.</p>
      ) : null}
    </div>
  );
}
