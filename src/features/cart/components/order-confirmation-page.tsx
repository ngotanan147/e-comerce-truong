import Link from "next/link";

type OrderConfirmationPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

type MockPaymentStatus = "success" | "failure" | "pending" | "cancel";

function getSearchParamValue(
  value: string | string[] | undefined
): string | null {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (Array.isArray(value)) {
    const firstValue = value.find(
      (entry) => typeof entry === "string" && entry.trim()
    );

    if (firstValue) {
      return firstValue.trim();
    }
  }

  return null;
}

function normalizeStatus(
  value: string | null
): MockPaymentStatus | "unknown" {
  if (
    value === "success" ||
    value === "failure" ||
    value === "pending" ||
    value === "cancel"
  ) {
    return value;
  }

  return "unknown";
}

export function OrderConfirmationPage({
  searchParams,
}: OrderConfirmationPageProps) {
  const status = normalizeStatus(getSearchParamValue(searchParams?.status));
  const orderId = getSearchParamValue(searchParams?.orderId);
  const cartId = getSearchParamValue(searchParams?.cartId);
  const paymentCollectionId = getSearchParamValue(
    searchParams?.paymentCollectionId
  );

  const title =
    status === "success"
      ? "Order created"
      : status === "failure"
        ? "Payment failed"
        : status === "pending"
          ? "Payment pending"
          : status === "cancel"
            ? "Payment canceled"
            : "Payment status unavailable";

  const description =
    status === "success"
      ? "Mock payment succeeded and the cart was completed."
      : status === "failure"
        ? "Mock payment stopped before cart completion."
        : status === "pending"
          ? "Mock payment is pending. No order was created."
          : status === "cancel"
            ? "Mock payment was canceled before order creation."
            : "Missing payment result data. Please retry from the cart.";

  return (
    <section className="content-wrap section-pad">
      <div className="surface-card mx-auto w-full max-w-2xl rounded-2xl p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[var(--text-muted)]">
          Order confirmation
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-[var(--text)]">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">{description}</p>

        <dl className="mt-6 space-y-2 rounded-xl border border-subtle bg-[var(--surface-1)] p-4 text-sm">
          <div className="flex items-start justify-between gap-3">
            <dt className="text-[var(--text-muted)]">Result</dt>
            <dd className="font-semibold uppercase tracking-[0.08em] text-[var(--text)]">
              {status}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="text-[var(--text-muted)]">Cart ID</dt>
            <dd className="break-all font-mono text-xs text-[var(--text)]">
              {cartId ?? "N/A"}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="text-[var(--text-muted)]">Payment collection</dt>
            <dd className="break-all font-mono text-xs text-[var(--text)]">
              {paymentCollectionId ?? "N/A"}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-3">
            <dt className="text-[var(--text-muted)]">Order ID</dt>
            <dd className="break-all font-mono text-xs text-[var(--text)]">
              {status === "success" && orderId ? orderId : "Not created"}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/cart"
            className="focus-accent btn-secondary inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition"
          >
            Back to cart
          </Link>
          <Link
            href="/"
            className="focus-accent btn-primary inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </section>
  );
}
