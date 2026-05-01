<template>
  <main class="relative overflow-hidden text-flora-muted">
    <div
      class="pointer-events-none absolute -left-24 top-20 h-[28rem] w-[28rem] rounded-full bg-flora-lilac/35 blur-[150px]"
    />
    <div
      class="pointer-events-none absolute -right-24 top-10 h-[30rem] w-[30rem] rounded-full bg-flora-lavender/25 blur-[160px]"
    />

    <section class="mx-auto max-w-6xl px-6 pb-16 pt-10">
      <nav class="text-center text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
        <NuxtLink :to="localePath('/')" class="transition hover:text-flora-deep">
          Home
        </NuxtLink>
        <span class="mx-2 text-flora-muted/40">/</span>
        <NuxtLink :to="localePath('/shop')" class="transition hover:text-flora-deep">
          Bouquets
        </NuxtLink>
        <span class="mx-2 text-flora-muted/40">/</span>
        <span class="text-flora-deep">Request</span>
      </nav>

      <div class="mt-12 grid gap-10 md:grid-cols-[1.05fr,0.95fr]">
        <div class="space-y-6">
          <div class="card">
            <p class="text-xs font-semibold uppercase tracking-[0.45em] text-flora-deep/70">
              Selected bouquet
            </p>
            <h1 class="mt-5 font-display text-5xl font-semibold text-flora-deep">
              {{ name }}
            </h1>
            <p class="mt-4 text-sm text-flora-muted/80">
              You’re requesting a single bouquet. After you submit your details, we confirm
              availability and delivery with you.
            </p>
            <p v-if="loading" class="mt-4 text-xs uppercase tracking-[0.3em] text-flora-muted/60">
              Loading…
            </p>
          </div>
        </div>

        <form class="card space-y-4" @submit.prevent>
          <div>
            <label class="block text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
              Full name
            </label>
            <input
              class="mt-2 w-full rounded-sm border border-flora-deep/15 bg-white/70 px-4 py-3 text-sm outline-none ring-flora-deep/20 focus:ring-2"
              type="text"
              autocomplete="name"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
              Phone
            </label>
            <input
              class="mt-2 w-full rounded-sm border border-flora-deep/15 bg-white/70 px-4 py-3 text-sm outline-none ring-flora-deep/20 focus:ring-2"
              type="tel"
              autocomplete="tel"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-[0.35em] text-flora-muted/70">
              City
            </label>
            <input
              class="mt-2 w-full rounded-sm border border-flora-deep/15 bg-white/70 px-4 py-3 text-sm outline-none ring-flora-deep/20 focus:ring-2"
              type="text"
              autocomplete="address-level2"
            />
          </div>

          <button type="submit" class="btn-primary w-full">
            Submit request
          </button>

          <p class="text-xs text-flora-muted/70">
            (Wiring this form to the API is the next step of the migration.)
          </p>
        </form>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useProductDetail } from "~/composables/useProductDetail";

const route = useRoute();
const slug = route.params.slug as string;

const { locale } = useI18n();
const localePath = useLocalePath();

const { product, loading } = useProductDetail(slug);

const name = computed(() => {
  if (!product.value) return slug;
  return product.value.name?.[locale.value] ?? product.value.name?.en ?? product.value.slug;
});
</script>

