import Image from "next/image";
import Link from "next/link";

import type { StoreProduct } from "@/lib/commerce/types";
import { formatPrice, getProductMinPrice } from "@/lib/commerce/utils";

type ProductCardProps = {
  product: StoreProduct;
  currencyCode: string;
};

export function ProductCard({ product, currencyCode }: ProductCardProps) {
  const imageUrl = product.thumbnail ?? product.images?.[0]?.url ?? null;
  const price = getProductMinPrice(product, currencyCode);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-black/10 bg-white transition hover:-translate-y-1 hover:shadow-[0_16px_60px_rgba(0,0,0,0.08)]">
      <Link
        href={`/p/${product.handle}`}
        className="relative block aspect-[4/5] overflow-hidden bg-zinc-100"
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
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
            No image
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-base font-semibold text-zinc-900">
            {product.title}
          </h3>
          <span className="text-sm font-semibold text-zinc-900">
            {formatPrice(price)}
          </span>
        </div>
        {product.categories?.length ? (
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
            {product.categories[0].name}
          </p>
        ) : null}
        <p className="text-sm text-zinc-600">
          {product.description ?? "A refined essential from our latest drop."}
        </p>
      </div>
    </article>
  );
}
