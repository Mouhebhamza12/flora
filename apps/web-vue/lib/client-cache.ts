type CacheState = {
  cache: Map<string, unknown>;
  inflight: Map<string, Promise<unknown>>;
};

function getClientState(): CacheState | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { __floraCacheState?: CacheState };
  if (!w.__floraCacheState) {
    w.__floraCacheState = { cache: new Map(), inflight: new Map() };
  }
  return w.__floraCacheState;
}

export function getCached<T>(key: string): T | undefined {
  const state = getClientState();
  if (!state) return undefined;
  return state.cache.get(key) as T | undefined;
}

export function setCached<T>(key: string, value: T) {
  const state = getClientState();
  if (!state) return;
  state.cache.set(key, value as unknown);
}

export function clearCache() {
  const state = getClientState();
  if (!state) return;
  state.cache.clear();
  state.inflight.clear();
}

export async function cached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const state = getClientState();
  if (!state) return fetcher();

  const cachedValue = state.cache.get(key) as T | undefined;
  if (cachedValue !== undefined) return cachedValue;

  const inflight = state.inflight.get(key) as Promise<T> | undefined;
  if (inflight) return inflight;

  const promise = fetcher()
    .then((value) => {
      state.cache.set(key, value as unknown);
      return value;
    })
    .finally(() => {
      state.inflight.delete(key);
    });

  state.inflight.set(key, promise as Promise<unknown>);
  return promise;
}

