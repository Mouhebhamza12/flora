<template>
  <div
    class="group flex flex-col items-center text-center"
    @pointerenter="handlePrefetch"
    @touchstart.passive="handlePrefetch"
  >
    <NuxtLink
      :to="localePath(`/shop/${product.slug}`)"
      class="relative mb-6 block aspect-[3/4] w-full overflow-hidden rounded-sm bg-rose-ivory"
    >
      <div class="absolute left-4 top-4 z-10">
        <span
          class="inline-block rounded-sm bg-white/90 px-3 py-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-rose-earth backdrop-blur-sm"
        >
          {{ tag }}
        </span>
      </div>

      <img
        v-if="imageUrl"
        :src="imageUrl"
        :alt="displayName"
        loading="lazy"
        class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div
        v-else
        class="h-full w-full bg-gradient-to-br from-rose-ivory via-rose-cream to-rose-blush/40 transition-transform duration-700 group-hover:scale-105"
      />
    </NuxtLink>

    <h3 class="mb-2 font-display text-2xl text-rose-earth">
      <NuxtLink :to="localePath(`/shop/${product.slug}`)">{{ displayName }}</NuxtLink>
    </h3>
    <p class="mb-6 text-sm font-medium tracking-wide text-rose-deep/80">
      {{ formattedPrice }}
    </p>

    <div class="flex w-full flex-col gap-3 px-4">
      <NuxtLink
        :to="localePath(`/order/${product.slug}`)"
        class="inline-flex w-full items-center justify-center rounded-sm bg-rose-earth py-3 text-xs font-semibold uppercase tracking-widest text-rose-ivory transition-transform hover:scale-[1.02] active:scale-[0.98]"
      >
        {{ t("Shop.request") }}
      </NuxtLink>
      <NuxtLink
        :to="localePath(`/shop/${product.slug}`)"
        class="inline-flex w-full items-center justify-center rounded-sm border border-rose-deep/20 py-3 text-xs font-semibold uppercase tracking-widest text-rose-earth transition-colors hover:border-rose-deep/50 hover:bg-rose-deep/5"
      >
        {{ t("Shop.view_details") }}
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Product } from "~/lib/types";
import { useImageUrls } from "~/composables/useImageUrls";

const props = defineProps<{
  product: Product;
  locale: string;
  onPrefetch?: (slug: string) => void;
}>();

const { t } = useI18n();
const localePath = useLocalePath();
const { publicUrl } = useImageUrls();

const displayName = computed(() => {
  return (
    props.product.name?.[props.locale] ??
    props.product.name?.en ??
    props.product.slug
  );
});

const tag = computed(() => {
  return (
    props.product.tags?.[0]?.tag?.name ??
    (props.product.isAvailable ? "Available" : "Unavailable")
  );
});

const primaryImageKey = computed(() => {
  const images = props.product.images ?? [];
  return images.find((i) => i.isPrimary)?.key ?? images[0]?.key ?? null;
});

const imageUrl = computed(() => publicUrl(primaryImageKey.value));

const formattedPrice = computed(() => {
  return new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency: props.product.currency ?? "DZD",
    maximumFractionDigits: 0,
  }).format(props.product.priceCents ?? 0);
});

function preload(src?: string | null) {
  if (!src || typeof window === "undefined") return;
  const img = new Image();
  img.src = src;
}

function handlePrefetch() {
  preload(imageUrl.value);
  props.onPrefetch?.(props.product.slug);
}
</script>

