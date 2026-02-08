"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useStorefrontAuth } from "@/features/auth/components/storefront-auth-provider";

const RESET_REQUEST_SUCCESS_MESSAGE =
  "If an account with that email exists, a reset link has been sent.";

function toErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Request failed. Please try again.";
}

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const resetToken = searchParams.get("token")?.trim() ?? "";
  const hasResetToken = resetToken.length > 0;

  const { isBusy, requestPasswordReset, resetPasswordWithToken } =
    useStorefrontAuth();

  const [requestEmail, setRequestEmail] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRequestSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const resetUrl = `${window.location.origin}/auth/reset-password`;
      await requestPasswordReset({
        email: requestEmail,
        metadata: {
          reset_url: resetUrl,
        },
      });
      setSuccessMessage(RESET_REQUEST_SUCCESS_MESSAGE);
      setRequestEmail("");
    } catch (error) {
      setErrorMessage(toErrorMessage(error));
    }
  };

  const handlePasswordUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!hasResetToken) {
      setErrorMessage("Reset token is missing. Request a new password reset link.");
      return;
    }

    if (nextPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    try {
      await resetPasswordWithToken({
        token: resetToken,
        password: nextPassword,
      });

      setSuccessMessage(
        "Password updated successfully. You can now sign in with your new password."
      );
      setNextPassword("");
      setConfirmPassword("");
    } catch (error) {
      setErrorMessage(toErrorMessage(error));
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
            Reset your password
          </h1>
          <p className="text-muted text-sm">
            {hasResetToken
              ? "Set a new password for your account."
              : "Request a password reset link sent to your email."}
          </p>
        </header>

        <article className="surface-card rounded-2xl p-6">
          {hasResetToken ? (
            <form
              className="space-y-4"
              onSubmit={(event) => void handlePasswordUpdate(event)}
            >
              <label className="block space-y-1">
                <span className="text-sm font-medium text-[var(--text)]">
                  New password
                </span>
                <input
                  required
                  autoComplete="new-password"
                  type="password"
                  value={nextPassword}
                  onChange={(event) => setNextPassword(event.target.value)}
                  className="focus-accent w-full rounded-xl border border-subtle bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
                  placeholder="Create a new password"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-sm font-medium text-[var(--text)]">
                  Confirm password
                </span>
                <input
                  required
                  autoComplete="new-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="focus-accent w-full rounded-xl border border-subtle bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
                  placeholder="Re-enter your new password"
                />
              </label>

              <button
                type="submit"
                disabled={isBusy}
                className="focus-accent btn-primary inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isBusy ? "Updating password..." : "Update password"}
              </button>

              <div className="text-right">
                <Link
                  href="/auth/reset-password"
                  className="focus-accent text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)] transition hover:text-[var(--text)]"
                >
                  Need a new reset link?
                </Link>
              </div>
            </form>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(event) => void handleRequestSubmit(event)}
            >
              <label className="block space-y-1">
                <span className="text-sm font-medium text-[var(--text)]">
                  Email
                </span>
                <input
                  required
                  autoComplete="email"
                  type="email"
                  value={requestEmail}
                  onChange={(event) => setRequestEmail(event.target.value)}
                  className="focus-accent w-full rounded-xl border border-subtle bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
                  placeholder="you@example.com"
                />
              </label>

              <button
                type="submit"
                disabled={isBusy}
                className="focus-accent btn-primary inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isBusy ? "Sending reset link..." : "Send reset link"}
              </button>
            </form>
          )}

          {successMessage ? (
            <p className="mt-4 rounded-xl border border-subtle bg-[var(--surface-2)] px-4 py-3 text-sm text-[var(--text)]">
              {successMessage}
            </p>
          ) : null}

          {errorMessage ? (
            <p className="mt-4 rounded-xl border border-[color:rgba(255,88,88,0.45)] bg-[color:rgba(255,88,88,0.12)] px-4 py-3 text-sm text-[color:#ffd0d0]">
              {errorMessage}
            </p>
          ) : null}

          <div className="mt-4 text-center">
            <Link
              href="/auth"
              className="focus-accent text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)] transition hover:text-[var(--text)]"
            >
              Back to sign in
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
