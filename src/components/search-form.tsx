type SearchFormProps = {
  initialQuery?: string;
};

export function SearchForm({ initialQuery }: SearchFormProps) {
  return (
    <form action="/search" method="get" className="flex w-full gap-3">
      <label className="sr-only" htmlFor="search-input">
        Search products
      </label>
      <input
        id="search-input"
        name="q"
        defaultValue={initialQuery}
        placeholder="Search by name or handle"
        className="w-full rounded-full border border-black/10 bg-white px-5 py-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-black/30"
      />
      <button
        type="submit"
        className="rounded-full bg-[var(--foreground)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--background)]"
      >
        Search
      </button>
    </form>
  );
}
