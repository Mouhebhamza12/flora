<template>
  <main class="relative min-h-screen overflow-hidden text-flora-muted">
    <div
      class="pointer-events-none absolute -left-24 top-20 h-[28rem] w-[28rem] rounded-full bg-rose-cream/40 blur-[150px]"
    />
    <div
      class="pointer-events-none absolute -right-24 top-10 h-[30rem] w-[30rem] rounded-full bg-rose-blush/20 blur-[160px]"
    />

    <section class="mx-auto max-w-7xl px-6 pb-24 pt-10">
      <nav
        class="text-center text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/60"
      >
        <NuxtLink :to="localePath('/')" class="transition hover:text-rose-earth">
          {{ t("ProductDetail.nav_home") }}
        </NuxtLink>
        <span class="mx-3 text-rose-deep/30">/</span>
        <NuxtLink :to="localePath('/shop')" class="transition hover:text-rose-earth">
          {{ t("ProductDetail.nav_shop") }}
        </NuxtLink>
        <span class="mx-3 text-rose-deep/30">/</span>
        <span class="text-rose-earth">{{ name }}</span>
      </nav>

      <ProductDetailSkeleton v-if="loading && !product" />

      <div v-else-if="!product" class="mt-16 rounded-sm bg-white/70 p-8 text-center">
        <p class="text-xl font-semibold">{{ t("ProductDetail.product_not_found") }}</p>
        <div class="mt-4">
          <NuxtLink :to="localePath('/shop')" class="underline">
            {{ t("ProductDetail.nav_shop") }}
          </NuxtLink>
        </div>
      </div>

      <template v-else>
        <div class="mt-12 grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
          <div class="flex justify-center">
            <ProductGallery :images="product.images ?? []" :name="name" />
          </div>

          <div
            class="relative flex flex-col justify-center rounded-sm bg-gradient-to-br from-rose-ivory/50 to-rose-cream/30 p-8 lg:p-16"
          >
            <span
              class="inline-flex w-fit items-center rounded-sm bg-white/80 px-3 py-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.25em] text-rose-earth backdrop-blur"
            >
              {{ tag }}
            </span>

            <h1 class="mt-8 font-display text-5xl font-light leading-tight text-rose-earth md:text-6xl">
              {{ name }}
            </h1>

            <p class="mt-6 font-display text-3xl font-medium text-rose-deep">
              {{ formattedPrice }}
            </p>

            <p v-if="description" class="mt-8 text-lg leading-relaxed text-rose-earth/70">
              {{ description }}
            </p>

            <div class="mt-12 flex flex-col gap-4 sm:flex-row">
              <NuxtLink
                :to="localePath(`/order/${product.slug}`)"
                class="flex-1 rounded-sm bg-rose-earth px-8 py-4 text-center text-sm font-bold uppercase tracking-widest text-rose-ivory transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {{ t("ProductDetail.request_bouquet") }}
              </NuxtLink>
              <NuxtLink
                :to="localePath('/custom')"
                class="flex-1 rounded-sm border-2 border-rose-deep/20 px-8 py-4 text-center text-sm font-bold uppercase tracking-widest text-rose-earth transition-colors hover:border-rose-deep/50 hover:bg-rose-deep/5"
              >
                {{ t("ProductDetail.custom_order") }}
              </NuxtLink>
            </div>

            <div class="mt-8 rounded-sm bg-rose-cream/30 p-6">
              <p class="text-sm uppercase tracking-wider text-rose-deep/70">
                {{ t("ProductDetail.delivery_payment") }}
              </p>
              <p class="mt-2 text-sm leading-relaxed text-rose-earth/70">
                {{ t("ProductDetail.delivery_info") }}
              </p>
            </div>

            <p class="mt-6 text-xs uppercase tracking-[0.3em] text-rose-deep/60">
              {{ product.isAvailable ? t("ProductDetail.in_stock") : t("ProductDetail.out_of_stock") }}
            </p>
          </div>
        </div>

        <section v-if="related.length" class="pt-24">
          <div class="mx-auto max-w-7xl px-6">
            <div class="mb-16 text-center">
              <span class="mb-4 inline-block text-xs font-bold uppercase tracking-[0.35em] text-rose-deep/70">
                {{ t("ProductDetail.discover_more") }}
              </span>
              <h2 class="font-display text-4xl font-light text-rose-earth md:text-5xl">
                {{ t("ProductDetail.you_might_love") }}
              </h2>
            </div>

            <ProductList :products="related" :locale="locale" />
          </div>
        </section>
      </template>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed } from "vue";
import ProductGallery from "~/components/shop/ProductGallery.vue";
import ProductList from "~/components/shop/ProductList.vue";
import ProductDetailSkeleton from "~/components/skeletons/ProductDetailSkeleton.vue";
import { useProductDetail } from "~/composables/useProductDetail";

const route = useRoute();
const slug = route.params.slug as string;

const { locale, t } = useI18n();
const localePath = useLocalePath();

const { product, related, loading } = useProductDetail(slug);

const name = computed(() => {
  if (!product.value) return slug;
  return product.value.name?.[locale.value] ?? product.value.name?.en ?? product.value.slug;
});

const description = computed(() => {
  if (!product.value?.description) return null;
  return product.value.description?.[locale.value] ?? product.value.description?.en ?? null;
});

const tag = computed(() => {
  return (
    product.value?.tags?.[0]?.tag?.name ??
    (product.value?.isAvailable ? "Available" : "Unavailable")
  );
});

const formattedPrice = computed(() => {
  const currency = product.value?.currency ?? "DZD";
  const amount = product.value?.priceCents ?? 0;
  return new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
});
</script>

