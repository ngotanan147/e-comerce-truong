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
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <section className="surface-section border-b border-subtle [background-image:var(--hero-gradient)]">
        <div className="content-wrap section-pad py-20 text-center">
          <h1 className="mb-4 text-4xl font-semibold tracking-tight md:text-5xl">
            Welcome to the Store
          </h1>
          <p className="text-muted mx-auto mb-8 max-w-2xl text-lg">
            Shop curated essentials by category, discover featured products, and
            browse highlights from our latest drop.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/search"
              className="btn-primary hover-accent-glow focus-accent inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition"
            >
              Search Products
            </Link>
            <Link
              href="#collections"
              className="btn-secondary focus-accent inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition"
            >
              View Categories
            </Link>
          </div>
        </div>
      </section>

      <section id="collections" className="content-wrap section-pad bg-[var(--bg-2)]">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-muted text-xs font-semibold uppercase tracking-[0.3em]">
              Categories
            </p>
            <h2 className="text-2xl font-semibold text-[var(--text)]">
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
                  className="surface-card surface-card-hover focus-accent hover-accent-glow rounded-2xl p-5 text-sm font-semibold text-[var(--text)] transition"
                >
                  <p className="text-muted text-xs uppercase tracking-[0.2em]">
                    Collection
                  </p>
                  <p className="mt-2 text-base">{category.name}</p>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-muted rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-1)] p-6 text-sm">
            {categoriesError
              ? "Categories are temporarily unavailable. Please try again later."
              : "No categories found yet."}
          </div>
        )}
      </section>

      <section className="surface-section border-y border-subtle">
        <div className="content-wrap section-pad">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-muted text-xs font-semibold uppercase tracking-[0.3em]">
                Products
              </p>
              <h2 className="text-2xl font-semibold text-[var(--text)]">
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
            <div className="text-muted rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-1)] p-6 text-sm">
              {productsError
                ? "Products are temporarily unavailable. Please check your commerce connection."
                : "No products found yet."}
            </div>
          )}
        </div>
      </section>

      <section id="about" className="content-wrap section-pad bg-[var(--bg-2)]">
        <div className="mb-8 space-y-2">
          <p className="text-muted text-xs font-semibold uppercase tracking-[0.3em]">
            Stuff
          </p>
          <h2 className="text-2xl font-semibold text-[var(--text)]">
            More things you might like
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <article className="surface-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-[var(--text)]">
              Free shipping
            </h3>
            <p className="text-muted mt-2 text-sm">
              Complimentary shipping on qualifying orders, packed with care.
            </p>
          </article>
          <article className="surface-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-[var(--text)]">
              New arrivals weekly
            </h3>
            <p className="text-muted mt-2 text-sm">
              Fresh product drops every week so there is always something new.
            </p>
          </article>
          <article id="contact" className="surface-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-[var(--text)]">
              Need support?
            </h3>
            <p className="text-muted mt-2 text-sm">
              Reach us via contact channels for sizing, shipping, and order
              help.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
