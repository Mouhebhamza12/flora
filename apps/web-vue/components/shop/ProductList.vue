<template>
  <div class="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
    <ProductCard
      v-for="product in products"
      :key="product.id"
      :product="product"
      :locale="locale"
      :on-prefetch="onPrefetch"
    />
  </div>
</template>

<script setup lang="ts">
import type { Product } from "~/lib/types";
import ProductCard from "~/components/shop/ProductCard.vue";

defineProps<{
  products: Product[];
  locale: string;
  onPrefetch?: (slug: string) => void;
}>();
</script>

