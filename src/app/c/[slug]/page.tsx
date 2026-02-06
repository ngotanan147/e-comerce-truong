import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import {
  getCategoryByHandle,
  getDefaultRegion,
  listProducts,
} from "@/lib/commerce/server";
import { normalizeHandle, sortProducts } from "@/lib/commerce/utils";

const PAGE_SIZE = 9;

function getParam(value: string | string[] | undefined, fallback: string) {
  if (!value) return fallback;
  return Array.isArray(value) ? value[0] ?? fallback : value;
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    page?: string | string[];
    sort?: string | string[];
  }>;
}) {
  const { slug } = await params;
  if (!slug) notFound();

  const normalizedSlug = normalizeHandle(slug);
  if (!normalizedSlug) notFound();

  const resolvedSearchParams = await searchParams;
  const region = await getDefaultRegion();
  const currencyCode = (region?.currency_code ?? "usd").toUpperCase();
  const category = await getCategoryByHandle(normalizedSlug);

  if (!category) {
    return (
      <div className="content-wrap section-pad">
        <EmptyState
          title="Category not found"
          description="We could not find that category. Try another collection or search for a product."
          actionLabel="Search"
          actionHref="/search"
        />
      </div>
    );
  }

  const products = await listProducts({
    regionId: region?.id ?? null,
    categoryId: category.id,
    limit: 100,
  });

  const hasCategoryInfo = products.some(
    (product) => (product.categories ?? []).length > 0
  );
  const filteredProducts = hasCategoryInfo
    ? products.filter((product) => {
        const categories = product.categories ?? [];
        return categories.some(
          (item) =>
            item.id === category.id ||
        normalizeHandle(item.handle ?? item.name) === normalizedSlug
        );
      })
    : products;

  const sortKey =
    getParam(resolvedSearchParams?.sort, "newest") === "price"
      ? "price"
      : "newest";
  const sortedProducts = sortProducts(
    filteredProducts,
    sortKey,
    currencyCode
  );

  const pageParam = Number.parseInt(
    getParam(resolvedSearchParams?.page, "1"),
    10
  );
  const totalPages = Math.max(
    1,
    Math.ceil(sortedProducts.length / PAGE_SIZE)
  );
  const currentPage = Math.min(Math.max(pageParam, 1), totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageProducts = sortedProducts.slice(start, start + PAGE_SIZE);

  const buildUrl = (page: number, sort: "newest" | "price") => {
    const params = new URLSearchParams();
    if (sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/c/${slug}?${query}` : `/c/${slug}`;
  };

  return (
    <div className="content-wrap section-pad">
      <div className="flex flex-col gap-4 border-b border-black/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
            Category
          </p>
          <h1 className="text-3xl font-semibold text-zinc-900">
            {category.name}
          </h1>
          <p className="text-sm text-zinc-600">
            {sortedProducts.length} curated items
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-600">
          <span>Sort</span>
          <Link
            href={buildUrl(1, "newest")}
            className={`rounded-full border px-4 py-2 transition ${
              sortKey === "newest"
                ? "border-black bg-black text-white"
                : "border-black/15 hover:border-black/40"
            }`}
          >
            Newest
          </Link>
          <Link
            href={buildUrl(1, "price")}
            className={`rounded-full border px-4 py-2 transition ${
              sortKey === "price"
                ? "border-black bg-black text-white"
                : "border-black/15 hover:border-black/40"
            }`}
          >
            Price
          </Link>
        </div>
      </div>

      {pageProducts.length ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pageProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currencyCode={currencyCode}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10">
          <EmptyState
            title="No products yet"
            description="This category does not have any products at the moment."
            actionLabel="Search"
            actionHref="/search"
          />
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6 text-sm">
          <Link
            href={buildUrl(Math.max(currentPage - 1, 1), sortKey)}
            className={`rounded-full border px-4 py-2 ${
              currentPage === 1
                ? "pointer-events-none border-black/10 text-zinc-400"
                : "border-black/20 text-zinc-700"
            }`}
          >
            Previous
          </Link>
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
            Page {currentPage} of {totalPages}
          </span>
          <Link
            href={buildUrl(Math.min(currentPage + 1, totalPages), sortKey)}
            className={`rounded-full border px-4 py-2 ${
              currentPage === totalPages
                ? "pointer-events-none border-black/10 text-zinc-400"
                : "border-black/20 text-zinc-700"
            }`}
          >
            Next
          </Link>
        </div>
      ) : null}
    </div>
  );
}
