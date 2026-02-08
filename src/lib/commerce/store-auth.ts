import type { StoreCustomer, StoreCustomerResponse } from "./types";

type AuthTokenResponse = {
  token?: string;
};

type StorefrontRequestOptions = {
  method?: "GET" | "POST" | "DELETE";
  body?: unknown;
  headers?: HeadersInit;
  allowUnauthorized?: boolean;
  responseType?: "json" | "none";
};

export type StorefrontRegisterInput = {
  username: string;
  email: string;
  password: string;
};

export type StorefrontLoginInput = {
  email: string;
  password: string;
};

export type StorefrontPasswordResetRequestInput = {
  email: string;
  metadata?: Record<string, unknown>;
};

export type StorefrontPasswordResetUpdateInput = {
  token: string;
  password: string;
};

function getCommerceBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_COMMERCE_URL ??
    process.env.COMMERCE_URL ??
    "http://localhost:9000"
  );
}

function getStorePublishableKey() {
  const key =
    process.env.NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY ??
    process.env.COMMERCE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ??
    process.env.MEDUSA_PUBLISHABLE_KEY;

  if (!key) {
    throw new Error(
      "Missing Medusa publishable API key. Set NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY."
    );
  }

  return key;
}

function toErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Request failed. Please try again.";
}

async function parseApiError(response: Response) {
  const bodyText = await response.text();

  if (bodyText.trim()) {
    try {
      const payload = JSON.parse(bodyText) as { message?: unknown };
      if (typeof payload.message === "string" && payload.message.trim()) {
        return payload.message;
      }
    } catch {
      // Non-JSON error payloads can still provide useful text.
    }

    return bodyText.trim();
  }

  return `Request failed (${response.status}).`;
}

function getResetToken(token: string) {
  const normalized = token.trim();
  if (!normalized) {
    throw new Error("Reset token is required.");
  }

  return normalized;
}

async function requestStorefront<T>(
  path: string,
  options: StorefrontRequestOptions = {}
) {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  headers.set("x-publishable-api-key", getStorePublishableKey());

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${getCommerceBaseUrl()}${path}`, {
    method: options.method ?? "GET",
    headers,
    body:
      options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
    credentials: "include",
  });

  if (
    options.allowUnauthorized &&
    (response.status === 401 || response.status === 403)
  ) {
    return null;
  }

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  if (options.responseType === "none" || response.status === 204) {
    return null as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    return null as T;
  }
}

function getAuthToken(payload: AuthTokenResponse | null) {
  const token = payload?.token?.trim();
  if (!token) {
    throw new Error("Auth token was not returned by the server.");
  }

  return token;
}

export async function getSessionCustomer() {
  const response = await requestStorefront<StoreCustomerResponse>(
    "/store/customers/me",
    { allowUnauthorized: true }
  );

  return response?.customer ?? null;
}

export async function loginCustomer(input: StorefrontLoginInput) {
  try {
    const authPayload = await requestStorefront<AuthTokenResponse>(
      "/auth/customer/emailpass",
      {
        method: "POST",
        body: {
          email: input.email.trim(),
          password: input.password,
        },
      }
    );

    const token = getAuthToken(authPayload);
    await requestStorefront("/auth/session", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const customer = await getSessionCustomer();
    if (!customer) {
      throw new Error("Login succeeded but no customer session is available.");
    }

    return customer;
  } catch (error) {
    throw new Error(toErrorMessage(error));
  }
}

export async function registerCustomer(input: StorefrontRegisterInput) {
  try {
    const email = input.email.trim();
    const password = input.password;
    const username = input.username.trim();

    const authPayload = await requestStorefront<AuthTokenResponse>(
      "/auth/customer/emailpass/register",
      {
        method: "POST",
        body: { email, password },
      }
    );

    const token = getAuthToken(authPayload);
    await requestStorefront<StoreCustomerResponse>("/store/customers", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: {
        email,
        first_name: username,
      },
    });

    return loginCustomer({ email, password });
  } catch (error) {
    throw new Error(toErrorMessage(error));
  }
}

export async function logoutCustomer() {
  try {
    await requestStorefront("/auth/session", {
      method: "DELETE",
      allowUnauthorized: true,
    });
  } catch (error) {
    throw new Error(toErrorMessage(error));
  }
}

export async function requestCustomerPasswordReset(
  input: StorefrontPasswordResetRequestInput
) {
  try {
    await requestStorefront("/auth/customer/emailpass/reset-password", {
      method: "POST",
      body: {
        identifier: input.email.trim(),
        metadata: input.metadata ?? {},
      },
      responseType: "none",
    });
  } catch (error) {
    throw new Error(toErrorMessage(error));
  }
}

export async function resetCustomerPassword(
  input: StorefrontPasswordResetUpdateInput
) {
  try {
    await requestStorefront("/auth/customer/emailpass/update", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getResetToken(input.token)}`,
      },
      body: {
        password: input.password,
      },
      responseType: "none",
    });
  } catch (error) {
    throw new Error(toErrorMessage(error));
  }
}

export type { StoreCustomer };
