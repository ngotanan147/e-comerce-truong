import Link from "next/link";

const footerGroups = [
  {
    title: "Shop",
    links: [
      { label: "New arrivals", href: "/#collections" },
      { label: "Best sellers", href: "/#collections" },
      { label: "Gift cards", href: "/#collections" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/#about" },
      { label: "Sustainability", href: "/#about" },
      { label: "Contact", href: "/#contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Shipping & returns", href: "/#contact" },
      { label: "FAQs", href: "/#contact" },
      { label: "Track order", href: "/#contact" },
    ],
  },
];

const utilityLinks = [
  { label: "Privacy", href: "/#privacy" },
  { label: "Terms", href: "/#terms" },
  { label: "Accessibility", href: "/#accessibility" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-black/10 bg-[var(--background)]">
      <div className="content-wrap py-12">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_2fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--foreground)] text-xs font-semibold text-[var(--background)]">
                SF
              </span>
              <span className="text-lg font-semibold tracking-tight">
                Storefront
              </span>
            </div>
            <p className="text-sm text-zinc-600">
              A curated collection of essentials, designed for quiet confidence.
            </p>
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
              Open daily · Ships worldwide
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <p className="text-sm font-semibold">{group.title}</p>
                <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-zinc-900"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-black/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>(c) 2026 Storefront. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            {utilityLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="transition-colors hover:text-zinc-700"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
