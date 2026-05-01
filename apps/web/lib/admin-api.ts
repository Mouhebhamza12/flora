"use client";

type ApiError = {
  message?: string | string[];
};

const normalizePath = (path: string) => path.replace(/^\//, "");
const proxyUrl = (path: string) => `/api/admin/proxy/${normalizePath(path)}`;

const buildHeaders = (options?: RequestInit) => {
  const headers = new Headers(options?.headers ?? {});
  if (options?.body && options.body instanceof FormData) {
    // Browser sets boundary automatically
  } else if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
};

const parseError = async (response: Response) => {
  const data = (await response.json().catch(() => ({}))) as ApiError;
  if (Array.isArray(data?.message)) {
    return data.message[0];
  }
  return data?.message ?? "Request failed";
};

export async function adminFetch<T>(path: string, options: RequestInit = {}) {
  const response = await fetch(proxyUrl(path), {
    ...options,
    headers: buildHeaders(options),
    cache: "no-store"
  });

  if (response.status === 401) {
    await adminLogout().catch(() => null);
    throw new Error("Session expired. Please sign in again.");
  }

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return (await response.json()) as T;
}

export async function adminFetchText(path: string, options: RequestInit = {}) {
  const response = await fetch(proxyUrl(path), {
    ...options,
    headers: buildHeaders(options),
    cache: "no-store"
  });

  if (response.status === 401) {
    await adminLogout().catch(() => null);
    throw new Error("Session expired. Please sign in again.");
  }

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.text();
}

export async function adminLogout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("admin_last_activity");
  }
  await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
}
