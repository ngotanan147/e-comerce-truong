import Link from "next/link";

type EmptyStateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface-1)] px-6 py-16 text-center">
      <h3 className="text-lg font-semibold text-[var(--text)]">{title}</h3>
      {description ? (
        <p className="text-muted max-w-md text-sm">{description}</p>
      ) : null}
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="btn-primary hover-accent-glow focus-accent mt-2 inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
