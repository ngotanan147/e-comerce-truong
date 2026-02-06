import Image from "next/image";
import { notFound } from "next/navigation";

import { VariantSelector } from "@/components/variant-selector";
import { getDefaultRegion, getProductByHandle } from "@/lib/commerce/server";

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const region = await getDefaultRegion();
  const currencyCode = (region?.currency_code ?? "usd").toUpperCase();
  const product = await getProductByHandle(params.slug, region?.id ?? undefined);

  if (!product) {
    notFound();
  }

  const images = product.images?.length
    ? product.images
    : product.thumbnail
      ? [{ url: product.thumbnail }]
      : [];

  return (
    <div className="content-wrap section-pad">
      <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-zinc-100">
            {images[0] ? (
              <Image
                src={images[0].url}
                alt={product.title}
                fill
                sizes="(min-width: 1024px) 55vw, 90vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
                No image
              </div>
            )}
          </div>
          {images.length > 1 ? (
            <div className="grid grid-cols-3 gap-3">
              {images.slice(1, 4).map((image) => (
                <div
                  key={image.url}
                  className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-zinc-100"
                >
                  <Image
                    src={image.url}
                    alt={product.title}
                    fill
                    sizes="(min-width: 1024px) 18vw, 30vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
              Product
            </p>
            <h1 className="text-3xl font-semibold text-zinc-900">
              {product.title}
            </h1>
            {product.description ? (
              <p className="text-sm text-zinc-600">{product.description}</p>
            ) : null}
          </div>

          <VariantSelector product={product} currencyCode={currencyCode} />
        </div>
      </div>
    </div>
  );
}
