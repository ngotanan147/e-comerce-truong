"use client";

import { useCallback, useMemo, useState } from "react";
import type { StorefrontCartItem } from "@/lib/storefront-cart";
import {
  executeMockPaymentCheckout,
  isMockPaymentEnvironmentEnabled,
  type MockPaymentCheckoutResult,
  type MockPaymentState,
} from "@/lib/commerce/store-checkout";

export function useMockPaymentCheckout() {
  const [selectedState, setSelectedState] =
    useState<MockPaymentState>("success");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] =
    useState<MockPaymentCheckoutResult | null>(null);

  const isEnabled = useMemo(() => isMockPaymentEnvironmentEnabled(), []);

  const runCheckout = useCallback(
    async (items: StorefrontCartItem[]) => {
      if (!isEnabled) {
        throw new Error(
          "Mock payment is not available in this environment."
        );
      }

      setIsProcessing(true);
      setError(null);

      try {
        const result = await executeMockPaymentCheckout({
          items,
          mockState: selectedState,
        });

        setLastResult(result);
        return result;
      } catch (checkoutError) {
        const message =
          checkoutError instanceof Error && checkoutError.message
            ? checkoutError.message
            : "Mock payment request failed.";
        setError(message);
        throw checkoutError;
      } finally {
        setIsProcessing(false);
      }
    },
    [isEnabled, selectedState]
  );

  return {
    selectedState,
    setSelectedState,
    isEnabled,
    isProcessing,
    error,
    lastResult,
    runCheckout,
  };
}
