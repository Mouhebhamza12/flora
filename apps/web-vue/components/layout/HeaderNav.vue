<template>
  <header
    class="fixed left-0 right-0 top-0 z-40 border-b border-flora-deep/10 bg-white/70 backdrop-blur-xl"
  >
    <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
      <NuxtLink
        :to="localePath('/')"
        class="font-display text-xl font-semibold tracking-[0.18em] text-flora-deep"
      >
        Flora
      </NuxtLink>

      <nav
        class="hidden items-center gap-8 text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-flora-muted/80 md:flex"
      >
        <NuxtLink :to="localePath('/shop')" class="transition hover:text-flora-deep">
          {{ t("Navigation.bouquets") }}
        </NuxtLink>
        <NuxtLink
          :to="localePath('/custom')"
          class="transition hover:text-flora-deep"
        >
          {{ t("Navigation.custom") }}
        </NuxtLink>
      </nav>

      <div class="flex items-center gap-2">
        <NuxtLink
          v-for="code in localeCodes"
          :key="code"
          :to="switchLocalePath(code)"
          class="rounded-sm border px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.25em] transition"
          :class="
            code === locale
              ? 'border-flora-deep bg-white text-flora-deep'
              : 'border-flora-deep/20 text-flora-muted/70 hover:border-flora-deep/40 hover:text-flora-deep'
          "
        >
          {{ code }}
        </NuxtLink>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from "vue";

const { locale, t } = useI18n();
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();

const localeCodes = ["en", "fr", "ar"] as const;
const isRtl = computed(() => locale.value === "ar");

useHead(() => ({
  htmlAttrs: {
    lang: locale.value,
    dir: isRtl.value ? "rtl" : "ltr",
  },
}));
</script>

