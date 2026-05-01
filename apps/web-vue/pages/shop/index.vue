<template>
  <main class="relative min-h-screen overflow-hidden text-flora-muted">
    <div
      class="pointer-events-none absolute -left-24 top-20 h-[28rem] w-[28rem] rounded-full bg-rose-cream/40 blur-[150px]"
    />
    <div
      class="pointer-events-none absolute -right-24 top-10 h-[30rem] w-[30rem] rounded-full bg-rose-blush/20 blur-[160px]"
    />

    <section class="mx-auto max-w-7xl px-6 pb-24 pt-16">
      <nav
        class="mb-12 text-center text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/60"
      >
        <NuxtLink :to="localePath('/')" class="transition hover:text-rose-earth">
          {{ t("Shop.nav_home") }}
        </NuxtLink>
        <span class="mx-3 text-rose-deep/30">/</span>
        <span class="text-rose-earth">{{ t("Shop.nav_bouquets") }}</span>
      </nav>

      <div class="mx-auto mb-20 max-w-3xl text-center">
        <span
          class="mb-4 inline-block text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/80"
        >
          {{ t("Shop.section_title") }}
        </span>
        <h1 class="font-display text-5xl font-light text-rose-earth md:text-6xl">
          {{ t("Shop.headline") }}
        </h1>
        <p class="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-rose-earth/70">
          {{ t("Shop.description") }}
        </p>

        <div class="mt-8">
          <NuxtLink
            :to="localePath('/custom')"
            class="group inline-flex items-center gap-2 border-b border-rose-deep/30 pb-1 text-sm font-medium text-rose-deep transition-colors hover:border-rose-deep"
          >
            {{ t("Shop.prefer_custom") }}
            <span class="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </NuxtLink>
        </div>
      </div>

      <ProductGridSkeleton v-if="loading && !products" />

      <div v-else-if="error" class="rounded-sm bg-white/70 p-6 text-center">
        <p class="text-sm font-semibold uppercase tracking-[0.25em] text-rose-deep/70">
          {{ error }}
        </p>
      </div>

      <ProductList
        v-else
        :products="products ?? []"
        :locale="locale"
        :on-prefetch="prefetchProduct"
      />
    </section>
  </main>
</template>

<script setup lang="ts">
import ProductGridSkeleton from "~/components/skeletons/ProductGridSkeleton.vue";
import ProductList from "~/components/shop/ProductList.vue";
import { useProducts } from "~/composables/useProducts";

const { locale, t } = useI18n();
const localePath = useLocalePath();

const { products, loading, error, prefetchProduct } = useProducts({ limit: 50 });
</script>

