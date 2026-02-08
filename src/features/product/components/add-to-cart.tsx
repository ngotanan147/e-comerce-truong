"use client";

import { useState } from "react";

type CartItem = {
  variantId: string;
  quantity: number;
  addedAt: string;
};

type AddToCartButtonProps = {
  variantId?: string | null;
  disabled?: boolean;
};

const CART_KEY = "storefront-cart";

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  const stored = window.localStorage.getItem(CART_KEY);
  if (!stored) return [];

  try {
    const parsed = JSON.parse(stored) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function AddToCartButton({ variantId, disabled }: AddToCartButtonProps) {
  const [status, setStatus] = useState<"idle" | "added" | "error">("idle");

  const handleAdd = () => {
    if (!variantId) return;

    try {
      const cart = readCart();
      const existing = cart.find((item) => item.variantId === variantId);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          variantId,
          quantity: 1,
          addedAt: new Date().toISOString(),
        });
      }
      writeCart(cart);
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
