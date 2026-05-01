import type { Category, PagedResponse, Product, Settings } from "./types";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
const isProduction = process.env.NODE_ENV === "production";

function getServerBaseUrl() {
  if (configuredApiUrl) {
    return configuredApiUrl;
  }

  if (isProduction) {
    throw new Error("NEXT_PUBLIC_API_URL is required in production.");
  }

  return "http://localhost:4000/api";
}

const serverBaseUrl = getServerBaseUrl();

// Client-side requests should stay same-origin to avoid CORS issues.
const clientBaseUrl = "/api/public/proxy";

const baseUrl = typeof window === "undefined" ? serverBaseUrl : clientBaseUrl;

function buildUrl(path: string) {
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${baseUrl}/${cleanPath}`;
}

async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit, timeoutMs = 6000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetchWithTimeout(buildUrl(path), {
    ...init,
    headers: {
      ...(init?.headers ?? {})
    }
  });

  if (!res.ok) {
    throw new Error(`API request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export function getCategories(init?: RequestInit) {
  return apiGet<Category[]>("categories", init);
}

export function getProducts(query = "", init?: RequestInit) {
  const suffix = query ? `?${query}` : "";
  return apiGet<PagedResponse<Product>>(`products${suffix}`, init);
}

export function getProduct(slug: string, init?: RequestInit) {
  return apiGet<Product>(`products/${encodeURIComponent(slug)}`, init);
}

export function getSettings(init?: RequestInit) {
  return apiGet<Settings>("settings", init);
}
