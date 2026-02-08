import type { StoreCustomer, StoreCustomerResponse } from "./types";

type AuthTokenResponse = {
  token?: string;
};

type StorefrontRequestOptions = {
  method?: "GET" | "POST" | "DELETE";
  body?: unknown;
  headers?: HeadersInit;
  allowUnauthorized?: boolean;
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
  try {
    const payload = (await response.json()) as { message?: unknown };
    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message;
    }
  } catch {
    // Ignore parse failures and use status fallback.
  }

  return `Request failed (${response.status}).`;
}

function getAuthToken(payload: AuthTokenResponse | null) {
  const token = payload?.token?.trim();
  if (!token) {
    throw new Error("Auth token was not returned by the server.");
  }

  return token;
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

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json()) as T;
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

export type { StoreCustomer };
