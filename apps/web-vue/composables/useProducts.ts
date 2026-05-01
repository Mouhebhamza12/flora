import { onMounted, ref } from "vue";
import { cached, getCached, setCached } from "~/lib/client-cache";
import type { PagedResponse, Product } from "~/lib/types";
import { useApiClient } from "~/composables/useApiClient";

function scheduleIdle(callback: () => void) {
  if (typeof window === "undefined") return;
  const ric = (window as any).requestIdleCallback;
  if (typeof ric === "function") return ric(callback, { timeout: 1500 });
  return window.setTimeout(callback, 250);
}

export function useProducts(options: { limit?: number } = {}) {
  const limit = options.limit ?? 50;
  const products = ref<Product[] | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

  const { get } = useApiClient();

  async function load() {
    loading.value = true;
    error.value = null;

    const cachedList = getCached<Product[]>("/products");
    if (cachedList) {
      products.value = cachedList.slice(0, limit);
      loading.value = false;
      return;
    }

    try {
      const list = await cached("/products", async () => {
        const data = await get<PagedResponse<Product>>("products");
        return data.items ?? [];
      });
      setCached("/products", list);
      products.value = list.slice(0, limit);
    } catch (e: any) {
      products.value = null;
      error.value = e?.message ?? "Failed to load products";
    } finally {
      loading.value = false;
    }
  }

  async function prefetchProduct(slug: string) {
    if (!slug) return;
    const key = `product:${slug}`;
    if (getCached<Product>(key)) return;

    try {
      const product = await cached(key, () => get<Product>(`products/${encodeURIComponent(slug)}`));
      setCached(key, product);
    } catch {
      // ignore
    }
  }

  onMounted(() => {
    const cachedList = getCached<Product[]>("/products");
    if (cachedList) {
      products.value = cachedList.slice(0, limit);
      loading.value = false;
      return;
    }

    scheduleIdle(load);
  });

  return {
    products,
    loading,
    error,
    reload: load,
    prefetchProduct,
  };
}

