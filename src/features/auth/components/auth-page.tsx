"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useStorefrontAuth } from "@/features/auth/components/storefront-auth-provider";

type AuthView = "login" | "register";

export default function AuthPage() {
  const { status, customer, error, isBusy, login, register, logout } =
    useStorefrontAuth();
  const [view, setView] = useState<AuthView>("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const customerLabel =
    customer?.first_name?.trim() || customer?.email || "Customer";

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage(null);
    try {
      await login({
        email: loginEmail,
        password: loginPassword,
      });
      setSuccessMessage("Logged in successfully.");
    } catch {
      // Provider already stores and exposes a user-facing error message.
    }
  };

  const handleRegisterSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setSuccessMessage(null);
    try {
      await register({
        username: registerUsername,
        email: registerEmail,
        password: registerPassword,
      });
      setSuccessMessage("Account created and signed in.");
    } catch {
      // Provider already stores and exposes a user-facing error message.
    }
  };

  return (
    <section className="content-wrap section-pad">
      <div className="mx-auto w-full max-w-xl space-y-6">
        <header className="space-y-2 text-center">
          <p className="text-muted text-xs font-semibold uppercase tracking-[0.3em]">
            Account
          </p>
          <h1 className="text-3xl font-semibold text-[var(--text)]">
            Sign in or create your account
          </h1>
          <p className="text-muted text-sm">
            Email and password authentication only in this release.
          </p>
        </header>

        <article className="surface-card rounded-2xl p-6">
          {status === "loading" ? (
            <p className="text-muted text-sm">Checking your session...</p>
          ) : null}

          {status === "authenticated" ? (
            <div className="space-y-4">
              <p className="text-sm text-[var(--text)]">
                You are signed in as <strong>{customerLabel}</strong>.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    void logout().catch(() => undefined);
                  }}
                  disabled={isBusy}
                  className="focus-accent btn-secondary inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isBusy ? "Signing out..." : "Sign out"}
                </button>
                <Link
                  href="/"
                  className="focus-accent btn-primary inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition"
                >
                  Continue shopping
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2 rounded-full border border-subtle p-1">
                <button
                  type="button"
                  onClick={() => setView("login")}
                  className={`focus-accent rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
                    view === "login"
                      ? "bg-[var(--primary)] text-[var(--on-primary)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setView("register")}
                  className={`focus-accent rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
                    view === "register"
                      ? "bg-[var(--primary)] text-[var(--on-primary)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
                  }`}
                >
                  Register
                </button>
              </div>

              {view === "login" ? (
                <form
                  className="space-y-4"
                  onSubmit={(event) => void handleLoginSubmit(event)}
                >
                  <label className="block space-y-1">
                    <span className="text-sm font-medium text-[var(--text)]">
                      Email
                    </span>
                    <input
                      required
                      autoComplete="email"
                      type="email"
                      value={loginEmail}
                      onChange={(event) => setLoginEmail(event.target.value)}
                      className="focus-accent w-full rounded-xl border border-subtle bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
                      placeholder="you@example.com"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-sm font-medium text-[var(--text)]">
                      Password
                    </span>
                    <input
                      required
                      autoComplete="current-password"
                      type="password"
                      value={loginPassword}
                      onChange={(event) =>
                        setLoginPassword(event.target.value)
                      }
                      className="focus-accent w-full rounded-xl border border-subtle bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
                      placeholder="Enter your password"
                    />
                  </label>

                  <div className="flex justify-end">
                    <Link
                      href="/auth/reset-password"
                      className="focus-accent text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)] transition hover:text-[var(--text)]"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="focus-accent btn-primary inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isBusy ? "Signing in..." : "Sign in"}
                  </button>
                </form>
              ) : (
                <form
                  className="space-y-4"
                  onSubmit={(event) => void handleRegisterSubmit(event)}
                >
                  <label className="block space-y-1">
                    <span className="text-sm font-medium text-[var(--text)]">
                      Username
                    </span>
                    <input
                      required
                      autoComplete="username"
                      type="text"
                      value={registerUsername}
                      onChange={(event) =>
                        setRegisterUsername(event.target.value)
                      }
                      className="focus-accent w-full rounded-xl border border-subtle bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
                      placeholder="Choose a username"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-sm font-medium text-[var(--text)]">
                      Email
                    </span>
                    <input
                      required
                      autoComplete="email"
                      type="email"
                      value={registerEmail}
                      onChange={(event) =>
                        setRegisterEmail(event.target.value)
                      }
                      className="focus-accent w-full rounded-xl border border-subtle bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
                      placeholder="you@example.com"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-sm font-medium text-[var(--text)]">
                      Password
                    </span>
                    <input
                      required
                      autoComplete="new-password"
                      type="password"
                      value={registerPassword}
                      onChange={(event) =>
                        setRegisterPassword(event.target.value)
                      }
                      className="focus-accent w-full rounded-xl border border-subtle bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
                      placeholder="Create a password"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="focus-accent btn-primary inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isBusy ? "Creating account..." : "Create account"}
                  </button>
                </form>
              )}
            </div>
          )}

          {successMessage ? (
            <p className="mt-4 rounded-xl border border-subtle bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--text)]">
              {successMessage}
            </p>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-xl border border-[color:rgba(255,88,88,0.45)] bg-[color:rgba(255,88,88,0.12)] px-4 py-3 text-sm text-[color:#ffd0d0]">
              {error}
            </p>
          ) : null}
        </article>
      </div>
    </section>
  );
}
