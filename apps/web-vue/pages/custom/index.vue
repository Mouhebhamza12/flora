<template>
  <main class="relative min-h-screen overflow-hidden text-flora-muted">
    <div
      class="pointer-events-none absolute -left-24 top-20 h-[28rem] w-[28rem] rounded-full bg-rose-cream/40 blur-[150px]"
    />
    <div
      class="pointer-events-none absolute -right-24 top-10 h-[30rem] w-[30rem] rounded-full bg-rose-blush/20 blur-[160px]"
    />

    <section class="mx-auto max-w-6xl px-6 pb-24 pt-16">
      <nav
        class="mb-12 text-center text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/60"
      >
        <NuxtLink :to="localePath('/')" class="transition hover:text-rose-earth">
          {{ t("Custom.nav_home") }}
        </NuxtLink>
        <span class="mx-3 text-rose-deep/30">/</span>
        <span class="text-rose-earth">{{ t("Custom.nav_custom") }}</span>
      </nav>

      <div class="mx-auto mb-20 max-w-3xl text-center">
        <span
          class="mb-4 inline-block text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-rose-deep/80"
        >
          {{ t("Custom.section_title") }}
        </span>
        <h1 class="font-display text-5xl font-light text-rose-earth md:text-6xl">
          {{ t("Custom.headline") }}
        </h1>
        <p class="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-rose-earth/70">
          {{ t("Custom.description") }}
        </p>
      </div>

      <div class="card mx-auto max-w-2xl text-center">
        <p class="text-sm text-rose-earth/70">
          Custom request form migration is next. The API already supports up to 4 images per request.
        </p>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
</script>

