import { computed, onMounted, ref } from "vue";
import { cached, getCached, setCached } from "~/lib/client-cache";
import type { PagedResponse, Product } from "~/lib/types";
import { useApiClient } from "~/composables/useApiClient";

function scheduleIdle(callback: () => void) {
  if (typeof window === "undefined") return;
  const ric = (window as any).requestIdleCallback;
  if (typeof ric === "function") return ric(callback, { timeout: 1500 });
  return window.setTimeout(callback, 250);
}

export function useProductDetail(slug: string) {
  const product = ref<Product | null>(null);
  const related = ref<Product[]>([]);
  const loading = ref(true);
  const error = ref<string | null>(null);

  const { get } = useApiClient();
  const cacheKey = computed(() => `product:${slug}`);

  async function load() {
    if (!slug) return;

    loading.value = true;
    error.value = null;

    const cachedProduct = getCached<Product>(cacheKey.value);
    const cachedList = getCached<Product[]>("/products");

    if (cachedProduct) product.value = cachedProduct;
    if (cachedList) related.value = cachedList.filter((i) => i.slug !== slug).slice(0, 4);

    scheduleIdle(async () => {
      try {
        const [pRes, lRes] = await Promise.allSettled([
          cached(cacheKey.value, () => get<Product>(`products/${encodeURIComponent(slug)}`)),
          cached("/products", async () => {
            const data = await get<PagedResponse<Product>>("products");
            return data.items ?? [];
          }),
        ]);

        if (pRes.status === "fulfilled") {
          product.value = pRes.value;
          setCached(cacheKey.value, pRes.value);
        }

        if (lRes.status === "fulfilled") {
          setCached("/products", lRes.value);
          related.value = lRes.value.filter((i) => i.slug !== slug).slice(0, 4);
        }
      } catch (e: any) {
        error.value = e?.message ?? "Failed to load product";
      } finally {
        loading.value = false;
      }
    });
  }

  onMounted(load);

  async function prefetch() {
    if (!slug) return;
    try {
      const p = await cached(cacheKey.value, () => get<Product>(`products/${encodeURIComponent(slug)}`));
      setCached(cacheKey.value, p);
    } catch {
      // ignore
    }
  }

  return { product, related, loading, error, reload: load, prefetch };
}
