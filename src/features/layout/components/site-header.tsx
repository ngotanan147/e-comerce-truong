"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Search", href: "/search" },
  { label: "Collections", href: "/#collections" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="relative border-b border-subtle bg-[var(--surface-3)]">
      <div className="content-wrap">
        <div className="flex h-16 items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Storefront logo"
              width={1532}
              height={621}
              className="h-12 w-auto"
              priority
            />
          </Link>

          <nav
            className="text-muted hidden items-center gap-8 text-sm font-medium md:flex"
            aria-label="Primary"
          >
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="focus-accent rounded-sm transition-colors hover:text-[var(--text)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            aria-label="Toggle navigation"
            aria-controls="mobile-nav"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((value) => !value)}
            className="focus-accent inline-flex h-10 w-10 items-center justify-center rounded-full border border-subtle text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] md:hidden"
          >
            {isOpen ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="M6 6 18 18" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div aria-hidden className="shine-line h-px w-full opacity-75" />

      <div
        id="mobile-nav"
        className={`overflow-hidden border-t border-subtle bg-[var(--surface-3)] transition-[max-height,opacity] duration-300 ease-in-out md:hidden ${
          isOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav
          className="text-muted content-wrap flex flex-col gap-2 py-4 text-sm font-medium"
          aria-label="Mobile primary"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="focus-accent rounded-lg px-3 py-2 transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
