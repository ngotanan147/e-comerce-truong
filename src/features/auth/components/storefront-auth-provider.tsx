"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getSessionCustomer,
  loginCustomer,
  logoutCustomer,
  requestCustomerPasswordReset,
  registerCustomer,
  resetCustomerPassword,
  type StoreCustomer,
  type StorefrontLoginInput,
  type StorefrontPasswordResetRequestInput,
  type StorefrontPasswordResetUpdateInput,
  type StorefrontRegisterInput,
} from "@/lib/commerce/store-auth";

type StorefrontAuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated";

type StorefrontAuthContextValue = {
  status: StorefrontAuthStatus;
  customer: StoreCustomer | null;
  error: string | null;
  isBusy: boolean;
  refreshSession: () => Promise<void>;
  login: (input: StorefrontLoginInput) => Promise<void>;
  register: (input: StorefrontRegisterInput) => Promise<void>;
  requestPasswordReset: (
    input: StorefrontPasswordResetRequestInput
  ) => Promise<void>;
  resetPasswordWithToken: (
    input: StorefrontPasswordResetUpdateInput
  ) => Promise<void>;
  logout: () => Promise<void>;
};

const StorefrontAuthContext =
  createContext<StorefrontAuthContextValue | null>(null);

function toErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Request failed. Please try again.";
}

export function StorefrontAuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [status, setStatus] = useState<StorefrontAuthStatus>("loading");
  const [customer, setCustomer] = useState<StoreCustomer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const refreshSession = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      const currentCustomer = await getSessionCustomer();
      setCustomer(currentCustomer);
      setStatus(currentCustomer ? "authenticated" : "unauthenticated");
    } catch (nextError) {
      setCustomer(null);
      setStatus("unauthenticated");
      setError(toErrorMessage(nextError));
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (input: StorefrontLoginInput) => {
    setIsBusy(true);
    setError(null);

    try {
      const nextCustomer = await loginCustomer(input);
      setCustomer(nextCustomer);
      setStatus("authenticated");
    } catch (nextError) {
      setError(toErrorMessage(nextError));
      throw nextError;
    } finally {
      setIsBusy(false);
    }
  }, []);

  const register = useCallback(async (input: StorefrontRegisterInput) => {
    setIsBusy(true);
    setError(null);

    try {
      const nextCustomer = await registerCustomer(input);
      setCustomer(nextCustomer);
      setStatus("authenticated");
    } catch (nextError) {
      setError(toErrorMessage(nextError));
      throw nextError;
    } finally {
      setIsBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsBusy(true);
    setError(null);

    try {
      await logoutCustomer();
      setCustomer(null);
      setStatus("unauthenticated");
    } catch (nextError) {
      setError(toErrorMessage(nextError));
      throw nextError;
    } finally {
      setIsBusy(false);
    }
  }, []);

  const requestPasswordReset = useCallback(
    async (input: StorefrontPasswordResetRequestInput) => {
      setIsBusy(true);
      setError(null);

      try {
        await requestCustomerPasswordReset(input);
      } catch (nextError) {
        setError(toErrorMessage(nextError));
        throw nextError;
      } finally {
        setIsBusy(false);
      }
    },
    []
  );

  const resetPasswordWithToken = useCallback(
    async (input: StorefrontPasswordResetUpdateInput) => {
      setIsBusy(true);
      setError(null);

      try {
        await resetCustomerPassword(input);
      } catch (nextError) {
        setError(toErrorMessage(nextError));
        throw nextError;
      } finally {
        setIsBusy(false);
      }
    },
    []
  );

  const value = useMemo<StorefrontAuthContextValue>(
    () => ({
      status,
      customer,
      error,
      isBusy,
      refreshSession,
      login,
      register,
      requestPasswordReset,
      resetPasswordWithToken,
      logout,
    }),
    [
      customer,
      error,
      isBusy,
      login,
      logout,
      refreshSession,
      register,
      requestPasswordReset,
      resetPasswordWithToken,
      status,
    ]
  );

  return (
    <StorefrontAuthContext.Provider value={value}>
      {children}
    </StorefrontAuthContext.Provider>
  );
}

export function useStorefrontAuth() {
  const context = useContext(StorefrontAuthContext);
  if (!context) {
    throw new Error(
      "useStorefrontAuth must be used within StorefrontAuthProvider."
    );
  }

  return context;
}
