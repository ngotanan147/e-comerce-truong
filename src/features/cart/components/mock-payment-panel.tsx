"use client";

import { useRouter } from "next/navigation";
import type { StorefrontCartItem } from "@/lib/storefront-cart";
import { writeStorefrontCart } from "@/lib/storefront-cart";
import { useMockPaymentCheckout } from "@/features/cart/hooks/use-mock-payment-checkout";

type MockPaymentPanelProps = {
  items: StorefrontCartItem[];
};

const STATE_OPTIONS = [
  {
    value: "success",
    label: "Success",
    description: "Completes cart and creates a real order record.",
  },
  {
    value: "failure",
    label: "Failure",
    description: "Stops after payment session initialization.",
  },
  {
    value: "pending",
    label: "Pending",
    description: "Leaves payment in a pending mock state.",
  },
  {
    value: "cancel",
    label: "Cancel",
    description: "Simulates a user-canceled payment.",
  },
] as const;

export function MockPaymentPanel({ items }: MockPaymentPanelProps) {
  const router = useRouter();
  const {
    selectedState,
    setSelectedState,
    isEnabled,
    isProcessing,
    error,
    lastResult,
    runCheckout,
  } = useMockPaymentCheckout();

  if (!isEnabled) {
    return null;
  }

  const handleMockPayment = async () => {
    try {
      const result = await runCheckout(items);

      if (result.status === "success") {
        writeStorefrontCart([]);
      }

      const searchParams = new URLSearchParams({
        status: result.status,
        cartId: result.cartId,
      });

      if (result.orderId) {
        searchParams.set("orderId", result.orderId);
      }

      if (result.paymentCollectionId) {
        searchParams.set("paymentCollectionId", result.paymentCollectionId);
      }

      router.push(`/cart/order-confirmation?${searchParams.toString()}`);
    } catch {
      // The hook already stores a user-facing error state.
    }
  };

  return (
    <aside className="surface-card w-full rounded-2xl p-5">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]">
          Mock payment
        </p>
        <h2 className="text-lg font-semibold text-[var(--text)]">
          Checkout simulator (dev/staging)
        </h2>
        <p className="text-sm text-[var(--text-muted)]">
          Uses Medusa Store cart/payment endpoints. Only the success state
          completes cart and creates a real order.
        </p>
      </div>

      <fieldset className="mt-4 space-y-2">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
          Mock outcome
        </legend>

        {STATE_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-subtle bg-[var(--surface-1)] p-3"
          >
            <input
              type="radio"
              name="mock-payment-state"
              value={option.value}
              checked={selectedState === option.value}
              onChange={() => setSelectedState(option.value)}
              className="mt-1 h-4 w-4"
              disabled={isProcessing}
            />
            <span className="space-y-1">
              <span className="block text-sm font-semibold text-[var(--text)]">
                {option.label}
              </span>
              <span className="block text-xs text-[var(--text-muted)]">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleMockPayment}
          disabled={isProcessing || items.length === 0}
          className="btn-primary hover-accent-glow focus-accent inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition disabled:cursor-not-allowed disabled:bg-[var(--surface-2)] disabled:text-[var(--text-muted)]"
        >
          {isProcessing ? "Processing..." : "Run mock payment"}
        </button>

        {lastResult ? (
          <p className="text-xs text-[var(--text-muted)]">
            Last result: <span className="font-semibold">{lastResult.status}</span>
          </p>
        ) : null}
      </div>

      {error ? (
        <p className="mt-3 rounded-xl border border-[color:rgba(255,88,88,0.45)] bg-[color:rgba(255,88,88,0.12)] px-3 py-2 text-sm text-[color:#ffd0d0]">
          {error}
        </p>
      ) : null}
    </aside>
  );
}
