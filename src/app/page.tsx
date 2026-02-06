import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import {
  getDefaultRegion,
  listCategories,
  listProducts,
} from "@/lib/commerce/server";
import type {
  StoreProduct,
  StoreProductCategory,
} from "@/lib/commerce/types";
import { normalizeHandle } from "@/lib/commerce/utils";

const HOMEPAGE_PRODUCTS_LIMIT = 6;
const HOMEPAGE_CATEGORIES_LIMIT = 8;

export default async function Home() {
  let currencyCode = "USD";
  let productsError = false;
  let categoriesError = false;
  let regionId: string | null = null;

  try {
    const region = await getDefaultRegion();
    if (region?.currency_code) {
      currencyCode = region.currency_code.toUpperCase();
    }
    regionId = region?.id ?? null;
  } catch {
    productsError = true;
  }

  let products: StoreProduct[] = [];
  if (regionId) {
    try {
      products = await listProducts({
        regionId,
        limit: HOMEPAGE_PRODUCTS_LIMIT,
      });
    } catch {
      productsError = true;
    }
  } else {
    productsError = true;
  }

  let categories: StoreProductCategory[] = [];
  try {
    categories = await listCategories({ limit: HOMEPAGE_CATEGORIES_LIMIT });
  } catch {
    categoriesError = true;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <section className="border-b border-black/5 bg-zinc-50">
        <div className="content-wrap section-pad py-20 text-center">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl mb-4">
            Welcome to the Store
          </h1>
          <p className="text-lg text-zinc-600 max-w-2xl mx-auto mb-8">
            Shop curated essentials by category, discover featured products, and
            browse highlights from our latest drop.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/search"
              className="inline-flex items-center justify-center rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition hover:bg-black/80"
            >
              Search Products
            </Link>
            <Link
              href="#collections"
              className="inline-flex items-center justify-center rounded-full border border-black/15 bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:border-black/40"
            >
              View Categories
            </Link>
          </div>
        </div>
      </section>

      <section id="collections" className="content-wrap section-pad">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
              Categories
            </p>
            <h2 className="text-2xl font-semibold text-zinc-900">
              Shop by collection
            </h2>
          </div>
        </div>

        {categories.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const categorySlug = normalizeHandle(
                category.handle ?? category.name
              );
              return (
                <Link
                  key={category.id}
                  href={`/c/${categorySlug}`}
                  className="rounded-2xl border border-black/10 bg-white p-5 text-sm font-semibold text-zinc-900 transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)]"
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                    Collection
                  </p>
                  <p className="mt-2 text-base">{category.name}</p>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-black/15 bg-zinc-50 p-6 text-sm text-zinc-600">
            {categoriesError
              ? "Categories are temporarily unavailable. Please try again later."
              : "No categories found yet."}
          </div>
        )}
      </section>

      <section className="border-y border-black/5 bg-zinc-50/70">
        <div className="content-wrap section-pad">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
                Products
              </p>
              <h2 className="text-2xl font-semibold text-zinc-900">
                Featured picks
              </h2>
            </div>
          </div>

          {products.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currencyCode={currencyCode}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-black/15 bg-white p-6 text-sm text-zinc-600">
              {productsError
                ? "Products are temporarily unavailable. Please check your commerce connection."
                : "No products found yet."}
            </div>
          )}
        </div>
      </section>

      <section id="about" className="content-wrap section-pad">
        <div className="mb-8 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
            Stuff
          </p>
          <h2 className="text-2xl font-semibold text-zinc-900">
            More things you might like
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-black/10 bg-white p-6">
            <h3 className="text-lg font-semibold text-zinc-900">
              Free shipping
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              Complimentary shipping on qualifying orders, packed with care.
            </p>
          </article>
          <article className="rounded-2xl border border-black/10 bg-white p-6">
            <h3 className="text-lg font-semibold text-zinc-900">
              New arrivals weekly
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              Fresh product drops every week so there is always something new.
            </p>
          </article>
          <article
            id="contact"
            className="rounded-2xl border border-black/10 bg-white p-6"
          >
            <h3 className="text-lg font-semibold text-zinc-900">
              Need support?
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              Reach us via contact channels for sizing, shipping, and order
              help.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
