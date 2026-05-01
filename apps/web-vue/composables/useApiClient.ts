type ApiInit = RequestInit & { timeoutMs?: number };

function normalizeBase(url: string) {
  return url.replace(/\/$/, "");
}

function normalizePath(path: string) {
  return path.startsWith("/") ? path.slice(1) : path;
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export function useApiClient() {
  const config = useRuntimeConfig();
  const apiBase = normalizeBase(
    (config.public.apiBase as string | undefined) ?? "http://localhost:4000/api",
  );

  async function get<T>(path: string, init: ApiInit = {}): Promise<T> {
    const url = `${apiBase}/${normalizePath(path)}`;
    const res = await fetchWithTimeout(
      url,
      {
        ...init,
        headers: {
          ...(init.headers ?? {}),
        },
      },
      init.timeoutMs ?? 6000,
    );

    if (!res.ok) {
      throw new Error(`API request failed: ${res.status}`);
    }

    return (await res.json()) as T;
  }

  return { apiBase, get };
}

