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
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-black/15 bg-zinc-50 px-6 py-16 text-center">
      <h3 className="text-lg font-semibold text-zinc-900">{title}</h3>
      {description ? (
        <p className="max-w-md text-sm text-zinc-600">{description}</p>
      ) : null}
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-2 inline-flex items-center justify-center rounded-full bg-[var(--foreground)] px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--background)]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
