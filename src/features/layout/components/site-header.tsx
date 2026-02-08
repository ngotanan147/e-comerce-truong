"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStorefrontAuth } from "@/features/auth/components/storefront-auth-provider";
import {
  getStorefrontCartItemCount,
  readStorefrontCart,
  subscribeToStorefrontCart,
} from "@/lib/storefront-cart";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Collections", href: "/#collections" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(0);
  const { status, customer, isBusy, logout } = useStorefrontAuth();
  const badgeLabel = cartItemCount > 99 ? "99+" : String(cartItemCount);
  const isAuthenticated = status === "authenticated";
  const customerLabel =
    customer?.first_name?.trim() || customer?.email || "Account";

  useEffect(() => {
    const syncCartCount = () => {
      const itemCount = getStorefrontCartItemCount(readStorefrontCart());
      setCartItemCount(itemCount);
    };

    syncCartCount();
    return subscribeToStorefrontCart((items) => {
      setCartItemCount(getStorefrontCartItemCount(items));
    });
  }, []);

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

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 md:flex">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/auth"
                    className="focus-accent rounded-full border border-subtle px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                  >
                    {customerLabel}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      void logout().catch(() => undefined);
                    }}
                    disabled={isBusy}
                    className="focus-accent rounded-full border border-subtle px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isBusy ? "..." : "Sign out"}
                  </button>
                </>
              ) : (
                <Link
                  href="/auth"
                  className="focus-accent rounded-full border border-subtle px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                >
                  Sign in
                </Link>
              )}
            </div>

            <Link
              href="/cart"
              className="focus-accent relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-subtle text-[var(--text-muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
              aria-label={`Open cart (${cartItemCount} items)`}
            >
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
                <path d="M6 8h12l-1.5 10h-9z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-semibold leading-none text-[var(--on-primary)]">
                {badgeLabel}
              </span>
            </Link>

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
          <Link
            href="/cart"
            onClick={() => setIsOpen(false)}
            className="focus-accent rounded-lg px-3 py-2 transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            Cart ({cartItemCount})
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                href="/auth"
                onClick={() => setIsOpen(false)}
                className="focus-accent rounded-lg px-3 py-2 transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
              >
                {customerLabel}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  void logout().catch(() => undefined);
                }}
                disabled={isBusy}
                className="focus-accent rounded-lg px-3 py-2 text-left transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isBusy ? "Signing out..." : "Sign out"}
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              onClick={() => setIsOpen(false)}
              className="focus-accent rounded-lg px-3 py-2 transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
