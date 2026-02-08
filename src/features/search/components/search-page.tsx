import { SearchForm } from "@/features/search/components/search-form";
import { EmptyState } from "@/shared/components/empty-state";
import { ProductCard } from "@/shared/components/product-card";
import { getDefaultRegion, listProducts } from "@/lib/commerce/server";
import { filterProductsByQuery } from "@/lib/commerce/utils";

function getQuery(value: string | string[] | undefined) {
  if (!value) return "";
  return Array.isArray(value) ? value[0] ?? "" : value;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string | string[] }>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const region = await getDefaultRegion();
  const currencyCode = (region?.currency_code ?? "usd").toUpperCase();
  const query = getQuery(resolvedSearchParams.q).trim();

  const products = await listProducts({
    regionId: region?.id ?? null,
    limit: 100,
  });

  const results = query ? filterProductsByQuery(products, query) : [];

  return (
    <div className="content-wrap section-pad bg-[var(--bg-2)]">
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <p className="text-muted text-xs font-semibold uppercase tracking-[0.3em]">
            Search
          </p>
          <h1 className="text-3xl font-semibold text-[var(--text)]">
            Find your next essential
          </h1>
        </div>

        <SearchForm initialQuery={query} />
      </div>

      <div className="mt-10">
        {query && results.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {results.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currencyCode={currencyCode}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={query ? "No results" : "Search the catalog"}
            description={
              query
                ? "Try a different keyword or browse a category."
                : "Search by product name or handle to see matching items."
            }
          />
        )}
      </div>
    </div>
  );
}
