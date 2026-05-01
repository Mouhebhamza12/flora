<template>
  <div class="min-h-screen text-flora-muted">
    <HeaderNav v-if="showHeader" />
    <div :class="showHeader ? 'pt-20' : ''">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import HeaderNav from "~/components/layout/HeaderNav.vue";

const route = useRoute();
const localePath = useLocalePath();

function normalizePath(path: string) {
  if (!path || path === "/") return "/";
  return path.replace(/\/+$/, "");
}

const showHeader = computed(() => {
  const home = normalizePath(localePath("/"));
  const current = normalizePath(route.path);
  return current === home;
});
</script>
