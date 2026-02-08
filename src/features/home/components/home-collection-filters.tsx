"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

export type HomeCollectionOption = {
  id: string;
  name: string;
  slug: string;
};

type SortKey = "newest" | "price";

type QueryUpdate = {
  collection?: string | null;
  sort?: SortKey | null;
};

type UpdateOptions = {
  scrollToProducts?: boolean;
};

function useHomeFilterQuery(productsAnchorId: string) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const scrollToProducts = () => {
    const section = document.getElementById(productsAnchorId);
    if (!section) return;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const updateQuery = (
    update: QueryUpdate,
    options: UpdateOptions = {}
  ) => {
    const params = new URLSearchParams(searchParams.toString());

    if ("collection" in update) {
      const nextCollection = update.collection?.trim();
      if (nextCollection) {
        params.set("collection", nextCollection);
      } else {
        params.delete("collection");
      }
    }

    if ("sort" in update) {
      if (update.sort && update.sort !== "newest") {
        params.set("sort", update.sort);
      } else {
        params.delete("sort");
      }
    }

    const query = params.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    startTransition(() => {
      router.push(href, { scroll: false });
    });

    if (options.scrollToProducts) {
      requestAnimationFrame(scrollToProducts);
    }
  };

  return {
    isPending,
    setCollection: (collection: string | null, options?: UpdateOptions) =>
      updateQuery({ collection }, options),
    setSort: (sort: SortKey, options?: UpdateOptions) =>
      updateQuery({ sort }, options),
    clearCollection: (options?: UpdateOptions) =>
      updateQuery({ collection: null }, options),
    clearAll: (options?: UpdateOptions) =>
      updateQuery({ collection: null }, options),
  };
}

function getButtonClassName(isActive: boolean) {
  if (isActive) {
    return "focus-accent hover-accent-glow rounded-xl border border-transparent bg-[var(--primary)] px-3 py-2 text-left text-sm font-semibold text-[var(--on-primary)] transition";
  }

  return "focus-accent rounded-xl border border-subtle bg-[var(--surface-1)] px-3 py-2 text-left text-sm font-semibold text-[var(--text)] transition hover:border-[var(--primary-hover)] hover:bg-[var(--surface-2)]";
}

type CommonProps = {
  collections: HomeCollectionOption[];
  activeCollectionSlug: string | null;
  productsAnchorId: string;
};

export function HomeCollectionTiles({
  collections,
  activeCollectionSlug,
  productsAnchorId,
}: CommonProps) {
  const { isPending, setCollection } = useHomeFilterQuery(productsAnchorId);

  if (!collections.length) return null;

  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {collections.map((collection) => {
          const isActive = activeCollectionSlug === collection.slug;
          return (
            <button
              key={collection.id}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                setCollection(isActive ? null : collection.slug, {
                  scrollToProducts: true,
                })
              }
              className="surface-card surface-card-hover focus-accent hover-accent-glow rounded-2xl p-5 text-left transition"
            >
              <p className="text-muted text-xs uppercase tracking-[0.2em]">
                Collection
              </p>
              <p
                className={`mt-2 text-base font-semibold ${
                  isActive ? "text-[var(--primary-hover)]" : "text-[var(--text)]"
                }`}
              >
                {collection.name}
              </p>
              <p className="text-muted mt-2 text-xs">
                {isActive ? "Selected" : "Filter products"}
              </p>
            </button>
          );
        })}
      </div>
      {isPending ? (
        <p className="text-muted text-xs uppercase tracking-[0.2em]">
          Updating products...
        </p>
      ) : null}
    </div>
  );
}

type SidebarProps = CommonProps & {
  activeCollectionName: string | null;
};

export function HomeProductsFilterSidebar({
  collections,
  activeCollectionSlug,
  activeCollectionName,
  productsAnchorId,
}: SidebarProps) {
  const { clearAll, setCollection } = useHomeFilterQuery(productsAnchorId);

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <p className="text-muted text-xs font-semibold uppercase tracking-[0.2em]">
          Filters
        </p>
        <h3 className="text-lg font-semibold text-[var(--text)]">Collection</h3>
      </div>

      {collections.length ? (
        <div className="flex flex-col gap-2">
          {collections.map((collection) => {
            const isActive = activeCollectionSlug === collection.slug;
            return (
              <button
                key={`sidebar-${collection.id}`}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  setCollection(isActive ? null : collection.slug, {
                    scrollToProducts: true,
                  })
                }
                className={getButtonClassName(isActive)}
              >
                {collection.name}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-muted text-sm">
          Collections are temporarily unavailable.
        </p>
      )}

      {activeCollectionSlug ? (
        <div className="space-y-3 border-t border-subtle pt-4">
          <p className="text-muted text-xs">
            Active:{" "}
            <span className="text-[var(--text)]">
              {activeCollectionName ?? activeCollectionSlug}
            </span>
          </p>
          <button
            type="button"
            onClick={() => clearAll({ scrollToProducts: true })}
            className="focus-accent rounded-full border border-subtle px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text)] transition hover:border-[var(--primary-hover)]"
          >
            Clear all
          </button>
          <Link
            href={`/c/${activeCollectionSlug}`}
            className="text-muted focus-accent inline-flex text-xs font-semibold uppercase tracking-[0.2em] underline decoration-[var(--border)] underline-offset-4 transition hover:text-[var(--text)]"
          >
            View all on collection page
          </Link>
        </div>
      ) : null}
    </div>
  );
}

type ToolbarProps = CommonProps & {
  activeCollectionName: string | null;
  resultsCount: number;
  sortKey: SortKey;
};

export function HomeProductsToolbar({
  collections,
  activeCollectionSlug,
  activeCollectionName,
  resultsCount,
  sortKey,
  productsAnchorId,
}: ToolbarProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const {
    clearAll,
    clearCollection,
    isPending,
    setCollection,
    setSort,
  } = useHomeFilterQuery(productsAnchorId);

  const activeLabel = activeCollectionName ?? activeCollectionSlug;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 border-b border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-muted text-xs font-semibold uppercase tracking-[0.2em]">
            {resultsCount} result{resultsCount === 1 ? "" : "s"}
          </p>
          {isPending ? (
            <p className="text-muted text-xs uppercase tracking-[0.2em]">
              Updating products...
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSort("newest")}
            className={`focus-accent rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
              sortKey === "newest"
                ? "border-transparent bg-[var(--primary)] text-[var(--on-primary)]"
                : "border-subtle text-[var(--text-muted)] hover:border-[var(--primary-hover)] hover:text-[var(--text)]"
            }`}
          >
            Newest
          </button>
          <button
            type="button"
            onClick={() => setSort("price")}
            className={`focus-accent rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
              sortKey === "price"
                ? "border-transparent bg-[var(--primary)] text-[var(--on-primary)]"
                : "border-subtle text-[var(--text-muted)] hover:border-[var(--primary-hover)] hover:text-[var(--text)]"
            }`}
          >
            Price
          </button>
          <button
            type="button"
            onClick={() => setIsSheetOpen(true)}
            className="focus-accent rounded-full border border-subtle px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text)] transition hover:border-[var(--primary-hover)] lg:hidden"
          >
            Filters
          </button>
        </div>
      </div>

      {activeCollectionSlug ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-subtle bg-[var(--surface-1)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text)]">
            Collection: {activeLabel}
          </span>
          <button
            type="button"
            onClick={() => clearCollection({ scrollToProducts: false })}
            className="focus-accent rounded-full border border-subtle px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text)] transition hover:border-[var(--primary-hover)]"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => clearAll({ scrollToProducts: false })}
            className="focus-accent rounded-full border border-subtle px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text)] transition hover:border-[var(--primary-hover)]"
          >
            Clear all
          </button>
        </div>
      ) : null}

      {isSheetOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setIsSheetOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filters-title"
            className="surface-card absolute inset-x-0 bottom-0 rounded-t-3xl border-x-0 border-b-0 p-6 shadow-[var(--shadow-soft)]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3
                id="mobile-filters-title"
                className="text-lg font-semibold text-[var(--text)]"
              >
                Filter products
              </h3>
              <button
                type="button"
                onClick={() => setIsSheetOpen(false)}
                className="focus-accent rounded-full border border-subtle px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text)]"
              >
                Close
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {collections.map((collection) => {
                const isActive = activeCollectionSlug === collection.slug;
                return (
                  <button
                    key={`sheet-${collection.id}`}
                    type="button"
                    onClick={() => {
                      setCollection(isActive ? null : collection.slug, {
                        scrollToProducts: true,
                      });
                      setIsSheetOpen(false);
                    }}
                    className={getButtonClassName(isActive)}
                  >
                    {collection.name}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center gap-2 border-t border-subtle pt-4">
              <button
                type="button"
                onClick={() => {
                  clearAll({ scrollToProducts: true });
                  setIsSheetOpen(false);
                }}
                className="focus-accent rounded-full border border-subtle px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text)]"
              >
                Clear all
              </button>
              {activeCollectionSlug ? (
                <Link
                  href={`/c/${activeCollectionSlug}`}
                  className="text-muted focus-accent text-xs font-semibold uppercase tracking-[0.2em] underline decoration-[var(--border)] underline-offset-4"
                  onClick={() => setIsSheetOpen(false)}
                >
                  View all
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
