import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import type { StoreProduct } from "@/lib/commerce/types";
import { formatPrice, getProductMinPrice } from "@/lib/commerce/utils";

type ProductCardProps = {
  product: StoreProduct;
  currencyCode: string;
  actions?: ReactNode;
};

export function ProductCard({
  product,
  currencyCode,
  actions,
}: ProductCardProps) {
  const imageUrl = product.thumbnail ?? product.images?.[0]?.url ?? null;
  const price = getProductMinPrice(product, currencyCode);

  return (
    <article className="surface-card surface-card-hover hover-accent-glow group flex h-full flex-col overflow-hidden rounded-3xl transition hover:-translate-y-1">
      <Link
        href={`/p/${product.handle}`}
        className="focus-accent relative block aspect-[4/5] overflow-hidden bg-[var(--surface-3)]"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="text-muted flex h-full w-full items-center justify-center text-sm">
            No image
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-base font-semibold text-[var(--text)]">
            {product.title}
          </h3>
          <span className="text-sm font-semibold text-[var(--text)]">
            {formatPrice(price)}
          </span>
        </div>
        {product.categories?.length ? (
          <p className="text-muted text-xs uppercase tracking-[0.2em]">
            {product.categories[0].name}
          </p>
        ) : null}
        <p className="text-muted text-sm">
          {product.description ?? "A refined essential from our latest drop."}
        </p>
        {actions ? <div className="mt-auto pt-3">{actions}</div> : null}
      </div>
    </article>
  );
}
