"use client";

import { useMemo, useState } from "react";

import type { StoreProduct } from "@/lib/commerce/types";
import {
  formatPrice,
  getOptionValues,
  getProductMinPrice,
  getSelectedVariant,
  getVariantOptionsMap,
  getVariantPriceAmount,
  isOptionValueAvailable,
  isVariantInStock,
} from "@/lib/commerce/utils";
import { AddToCartButton } from "./add-to-cart";

type VariantSelectorProps = {
  product: StoreProduct;
  currencyCode: string;
};

export function VariantSelector({ product, currencyCode }: VariantSelectorProps) {
  const options = product.options ?? [];
  const defaultSelections = useMemo(() => {
    const initialVariant =
      (product.variants ?? []).find((variant) => isVariantInStock(variant)) ??
      product.variants?.[0] ??
      null;

    if (!initialVariant) return {};

    const variantMap = getVariantOptionsMap(initialVariant, options);
    return options.reduce<Record<string, string>>((acc, option) => {
      const value = variantMap[option.title];
      if (value) {
        acc[option.title] = value;
      }
      return acc;
    }, {});
  }, [options, product.variants]);

  const [selections, setSelections] = useState<Record<string, string>>(
    defaultSelections
  );

  const selectedVariant = useMemo(
    () => getSelectedVariant(product, selections),
    [product, selections]
  );

  const selectedPrice = selectedVariant
    ? getVariantPriceAmount(selectedVariant, currencyCode)
    : getProductMinPrice(product, currencyCode);
  const productImageUrl =
    product.images?.[0]?.url ?? product.thumbnail ?? undefined;

  const selectionComplete = options.every((option) => selections[option.title]);
  const isSelectedInStock = selectedVariant
    ? isVariantInStock(selectedVariant)
    : false;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-2xl font-semibold text-[var(--text)]">
          {formatPrice(selectedPrice)}
        </p>
        <p className="text-muted text-sm">
          {selectionComplete
            ? isSelectedInStock
              ? "In stock"
              : "Out of stock"
            : "Select color and size"}
        </p>
      </div>

      <div className="space-y-5">
        {options.map((option) => {
          const values = getOptionValues(product, option);
          return (
            <div key={option.id} className="space-y-3">
              <p className="text-sm font-semibold text-[var(--text)]">
                {option.title}
              </p>
              <div className="flex flex-wrap gap-2">
                {values.map((value) => {
                  const available = isOptionValueAvailable(
                    product,
                    option.title,
                    value,
                    selections
                  );
                  const isSelected = selections[option.title] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setSelections((prev) => ({
                          ...prev,
                          [option.title]: value,
                        }))
                      }
                      disabled={!available}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
                        isSelected
                          ? "border-transparent bg-[var(--primary)] text-[var(--on-primary)]"
                          : "border-subtle text-[var(--text-muted)] hover:border-[var(--primary-hover)] hover:text-[var(--text)]"
                      } ${
                        available
                          ? "focus-accent"
                          : "cursor-not-allowed border-dashed border-[var(--border)] text-[var(--text-muted)] opacity-70 line-through"
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <AddToCartButton
        variantId={selectedVariant?.id ?? null}
        productTitle={product.title}
        productHandle={product.handle}
        variantTitle={selectedVariant?.title}
        productImageUrl={productImageUrl}
        unitPriceAmount={selectedPrice?.amount}
        unitPriceCurrencyCode={selectedPrice?.currencyCode}
        disabled={!selectedVariant || !isSelectedInStock}
      />
    </div>
  );
}
