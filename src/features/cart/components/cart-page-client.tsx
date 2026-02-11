"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatPrice } from "@/lib/commerce/utils";
import {
  getStorefrontCartItemCount,
  getStorefrontCartSubtotal,
  readStorefrontCart,
  removeStorefrontCartItem,
  setStorefrontCartItemQuantity,
  subscribeToStorefrontCart,
  type StorefrontCartItem,
} from "@/lib/storefront-cart";
import { MockPaymentPanel } from "@/features/cart/components/mock-payment-panel";
import { EmptyState } from "@/shared/components/empty-state";

function getItemTitle(item: StorefrontCartItem) {
  return item.productTitle ?? "Product";
}

function getItemVariantLabel(item: StorefrontCartItem) {
  return item.variantTitle ?? `Variant ${item.variantId}`;
}

function getItemImageUrl(item: StorefrontCartItem) {
  return item.productImageUrl;
}

function getItemPriceDisplay(item: StorefrontCartItem) {
  if (item.unitPriceAmount == null) {
    return "Price unavailable";
  }

  return formatPrice({
    amount: item.unitPriceAmount,
    currencyCode: item.unitPriceCurrencyCode ?? "USD",
  });
}

function getLineTotal(item: StorefrontCartItem) {
  if (item.unitPriceAmount == null) {
    return null;
  }

  return item.unitPriceAmount * item.quantity;
}

export function CartPageClient() {
  const [items, setItems] = useState<StorefrontCartItem[]>([]);

  useEffect(() => {
    setItems(readStorefrontCart());
    return subscribeToStorefrontCart((nextItems) => {
      setItems(nextItems);
    });
  }, []);

  const totalItems = useMemo(
    () => getStorefrontCartItemCount(items),
    [items]
  );
  const subtotal = useMemo(
    () => getStorefrontCartSubtotal(items),
    [items]
  );
  const hasUnavailablePricing = useMemo(
    () => items.some((item) => item.unitPriceAmount == null),
    [items]
  );
  const subtotalCurrencyCode = useMemo(
    () =>
      items.find((item) => item.unitPriceAmount != null)
        ?.unitPriceCurrencyCode ?? "USD",
    [items]
  );

  if (!items.length) {
    return (
      <div className="content-wrap section-pad">
        <EmptyState
          title="Your cart is empty"
          description="Add a product to start building your order."
          actionLabel="Browse products"
          actionHref="/"
        />
      </div>
    );
  }

  return (
    <section className="content-wrap section-pad space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-muted text-xs font-semibold uppercase tracking-[0.3em]">
            Cart
          </p>
          <h1 className="text-3xl font-semibold text-[var(--text)]">
            Your items
          </h1>
          <p className="text-muted text-sm">
            {totalItems} {totalItems === 1 ? "item" : "items"} in cart
          </p>
        </div>

        <Link
          href="/"
          className="focus-accent btn-secondary inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition"
        >
          Continue shopping
        </Link>
      </header>

      <div className="space-y-4">
        {items.map((item) => {
          const imageUrl = getItemImageUrl(item);
          const lineTotal = getLineTotal(item);
          const lineTotalDisplay =
            lineTotal == null
              ? "Total unavailable"
              : formatPrice({
                  amount: lineTotal,
                  currencyCode:
                    item.unitPriceCurrencyCode ?? subtotalCurrencyCode,
                });

          return (
            <article
              key={item.variantId}
              className="surface-card rounded-2xl p-5"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-2)]">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={getItemTitle(item)}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="text-muted flex h-full w-full items-center justify-center px-1 text-center text-[10px] uppercase tracking-[0.12em]">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[var(--text)]">
                      {getItemTitle(item)}
                    </p>
                    <p className="text-muted text-xs uppercase tracking-[0.2em]">
                      {getItemVariantLabel(item)}
                    </p>
                    {item.productHandle ? (
                      <Link
                        href={`/p/${item.productHandle}`}
                        className="focus-accent text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary-hover)] hover:text-[var(--accent)]"
                      >
                        View product
                      </Link>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-col gap-3 md:items-end">
                  <div className="space-y-1 md:text-right">
                    <p className="text-muted text-[11px] font-semibold uppercase tracking-[0.2em]">
                      Unit {getItemPriceDisplay(item)}
                    </p>
                    <p className="text-sm font-semibold text-[var(--text)]">
                      {lineTotalDisplay}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center rounded-full border border-subtle">
                      <button
                        type="button"
                        onClick={() =>
                          setStorefrontCartItemQuantity(
                            item.variantId,
                            item.quantity - 1
                          )
                        }
                        className="focus-accent inline-flex h-9 w-9 items-center justify-center rounded-l-full text-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                        aria-label={`Decrease quantity for ${getItemTitle(item)}`}
                      >
                        -
                      </button>
                      <span className="min-w-10 text-center text-sm font-semibold text-[var(--text)]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setStorefrontCartItemQuantity(
                            item.variantId,
                            item.quantity + 1
                          )
                        }
                        className="focus-accent inline-flex h-9 w-9 items-center justify-center rounded-r-full text-lg text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                        aria-label={`Increase quantity for ${getItemTitle(item)}`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeStorefrontCartItem(item.variantId)}
                      className="focus-accent inline-flex h-9 items-center justify-center rounded-full border border-subtle px-4 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <aside className="surface-card ml-auto w-full max-w-lg rounded-2xl p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[var(--text)]">
              Items subtotal
            </p>
            <p className="text-muted text-xs">
              Shipping, taxes, and discounts are calculated at checkout.
            </p>
          </div>
          <p className="text-lg font-semibold text-[var(--text)]">
            {hasUnavailablePricing
              ? "Subtotal unavailable"
              : formatPrice({
                  amount: subtotal,
                  currencyCode: subtotalCurrencyCode,
                })}
          </p>
        </div>
      </aside>

      <div className="ml-auto w-full max-w-lg">
        <MockPaymentPanel items={items} />
      </div>
    </section>
  );
}
