import Link from "next/link";

import { EmptyState } from "@/shared/components/empty-state";
import {
  HomeCollectionTiles,
  HomeProductsFilterSidebar,
  HomeProductsToolbar,
  type HomeCollectionOption,
} from "@/features/home/components/home-collection-filters";
import { ProductCard } from "@/shared/components/product-card";
import {
  getCategoryByHandle,
  getDefaultRegion,
  listCategories,
  listProducts,
} from "@/lib/commerce/server";
import type {
  StoreProduct,
  StoreProductCategory,
} from "@/lib/commerce/types";
import {
  filterProductsByQuery,
  normalizeHandle,
  sortProducts,
} from "@/lib/commerce/utils";

const HOMEPAGE_PRODUCTS_LIMIT = 24;
const HOMEPAGE_CATEGORIES_LIMIT = 8;
const PRODUCTS_ANCHOR_ID = "products";

type HomeSearchParams = {
  collection?: string | string[];
  q?: string | string[];
  sort?: string | string[];
};

type SortKey = "newest" | "price";

function getParam(value: string | string[] | undefined, fallback: string) {
  if (!value) return fallback;
  return Array.isArray(value) ? value[0] ?? fallback : value;
}

function toCollectionOptions(categories: StoreProductCategory[]) {
  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: normalizeHandle(category.handle ?? category.name),
  }));
}

function filterProductsForCategory(
  products: StoreProduct[],
  category: StoreProductCategory,
  normalizedSlug: string
) {
  const hasCategoryInfo = products.some(
    (product) => (product.categories ?? []).length > 0
  );

  if (!hasCategoryInfo) return products;

  return products.filter((product) => {
    const categories = product.categories ?? [];
    return categories.some(
      (item) =>
        item.id === category.id ||
        normalizeHandle(item.handle ?? item.name) === normalizedSlug
    );
  });
}

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<HomeSearchParams>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const activeCollectionSlug = normalizeHandle(
    getParam(resolvedSearchParams.collection, "")
  );
  const activeSearchQuery = getParam(resolvedSearchParams.q, "").trim();
  const sortKey: SortKey =
    getParam(resolvedSearchParams.sort, "newest") === "price"
      ? "price"
      : "newest";

  let currencyCode = "USD";
  let productsError = false;
  let categoriesError = false;
  let regionId: string | null = null;
  let activeCategory: StoreProductCategory | null = null;

  try {
    const region = await getDefaultRegion();
    if (region?.currency_code) {
      currencyCode = region.currency_code.toUpperCase();
    }
    regionId = region?.id ?? null;
  } catch {
    productsError = true;
  }

  let categories: StoreProductCategory[] = [];
  try {
    categories = await listCategories({ limit: HOMEPAGE_CATEGORIES_LIMIT });
  } catch {
    categoriesError = true;
  }

  let collectionOptions: HomeCollectionOption[] = toCollectionOptions(categories);

  if (activeCollectionSlug) {
    const matchedCategory =
      categories.find(
        (category) =>
          normalizeHandle(category.handle ?? category.name) ===
          activeCollectionSlug
      ) ?? null;

    if (matchedCategory) {
      activeCategory = matchedCategory;
    } else {
      try {
        activeCategory = await getCategoryByHandle(activeCollectionSlug);
      } catch {
        activeCategory = null;
      }
    }
  }

  if (
    activeCategory &&
    !collectionOptions.some((collection) => collection.id === activeCategory.id)
  ) {
    collectionOptions = [
      {
        id: activeCategory.id,
        name: activeCategory.name,
        slug: normalizeHandle(activeCategory.handle ?? activeCategory.name),
      },
      ...collectionOptions,
    ];
  }

  let products: StoreProduct[] = [];
  if (regionId) {
    if (!activeCollectionSlug || activeCategory) {
      try {
        products = await listProducts({
          regionId,
          categoryId: activeCategory?.id,
          limit:
            activeCategory || activeSearchQuery
              ? 100
              : HOMEPAGE_PRODUCTS_LIMIT,
        });

        if (activeCategory && activeCollectionSlug) {
          products = filterProductsForCategory(
            products,
            activeCategory,
            activeCollectionSlug
          );
        }
      } catch {
        productsError = true;
      }
    }
  } else {
    productsError = true;
  }

  const filteredProducts = activeSearchQuery
    ? filterProductsByQuery(products, activeSearchQuery)
    : products;
  const sortedProducts = sortProducts(filteredProducts, sortKey, currencyCode);
  const activeCollectionName = activeCategory?.name ?? null;
  const hasUnknownCollectionFilter = Boolean(
    activeCollectionSlug && !activeCategory
  );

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

      <section
        id="collections"
        className="content-wrap section-pad bg-[var(--bg-2)]"
      >
        <div className="mb-8 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-muted text-xs font-semibold uppercase tracking-[0.3em]">
              Categories
            </p>
            <h2 className="text-2xl font-semibold text-[var(--text)]">
              Shop by collection
            </h2>
          </div>
          {activeCollectionSlug ? (
            <Link
              href={`/c/${activeCollectionSlug}`}
              className="text-muted focus-accent text-xs font-semibold uppercase tracking-[0.2em] underline decoration-[var(--border)] underline-offset-4 transition hover:text-[var(--text)]"
            >
              View all
            </Link>
          ) : null}
        </div>

        {collectionOptions.length ? (
          <HomeCollectionTiles
            collections={collectionOptions}
            activeCollectionSlug={activeCollectionSlug || null}
            productsAnchorId={PRODUCTS_ANCHOR_ID}
          />
        ) : (
          <div className="text-muted rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-1)] p-6 text-sm">
            {categoriesError
              ? "Categories are temporarily unavailable. Please try again later."
              : "No categories found yet."}
          </div>
        )}
      </section>

      <section
        id={PRODUCTS_ANCHOR_ID}
        className="surface-section border-y border-subtle scroll-mt-24"
      >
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

          <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <aside className="hidden lg:block">
              <div className="surface-card rounded-2xl p-5 lg:sticky lg:top-24">
                <HomeProductsFilterSidebar
                  collections={collectionOptions}
                  activeCollectionSlug={activeCollectionSlug || null}
                  activeCollectionName={activeCollectionName}
                  activeSearchQuery={activeSearchQuery}
                  productsAnchorId={PRODUCTS_ANCHOR_ID}
                />
              </div>
            </aside>

            <div className="min-w-0">
              <HomeProductsToolbar
                collections={collectionOptions}
                activeCollectionSlug={activeCollectionSlug || null}
                activeCollectionName={activeCollectionName}
                activeSearchQuery={activeSearchQuery}
                resultsCount={sortedProducts.length}
                sortKey={sortKey}
                productsAnchorId={PRODUCTS_ANCHOR_ID}
              />

              {hasUnknownCollectionFilter ? (
                <div className="mb-6 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-1)] p-4 text-sm">
                  <p className="text-[var(--text)]">
                    Collection <strong>{activeCollectionSlug}</strong> was not
                    found. Try another filter.
                  </p>
                </div>
              ) : null}

              {sortedProducts.length ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {sortedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      currencyCode={currencyCode}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-2">
                  <EmptyState
                    title={
                      hasUnknownCollectionFilter
                        ? "Collection not found"
                        : "No products found"
                    }
                    description={
                      productsError
                        ? "Products are temporarily unavailable. Please check your commerce connection."
                        : activeSearchQuery
                          ? "Try a different keyword or clear search filters."
                          : "Try clearing filters or selecting another collection."
                    }
                  />
                </div>
              )}
            </div>
          </div>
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
