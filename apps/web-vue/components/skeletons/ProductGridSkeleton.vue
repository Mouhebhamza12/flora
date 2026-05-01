<template>
  <div class="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
    <ProductSkeleton v-for="i in 8" :key="i" />
  </div>
</template>

<script setup lang="ts">
import ProductSkeleton from "~/components/skeletons/ProductSkeleton.vue";
</script>

