const CACHE = new Map<string, unknown>();

export function getCached<T = unknown>(key: string): T | undefined {
  return CACHE.get(key) as T | undefined;
}

export function setCached(key: string, value: unknown) {
  try {
    CACHE.set(key, value);
  } catch {
    // ignore
  }
}

export function clearCache() {
  CACHE.clear();
}
