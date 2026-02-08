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
        className="w-full rounded-full border border-subtle bg-[var(--surface-1)] px-5 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--primary-hover)] focus:shadow-[0_0_0_2px_var(--focus-ring)]"
      />
      <button
        type="submit"
        className="btn-primary hover-accent-glow focus-accent rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] transition"
      >
        Search
      </button>
    </form>
  );
}
