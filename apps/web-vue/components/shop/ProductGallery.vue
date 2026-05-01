<template>
  <div class="w-full">
    <div
      class="relative mt-12 aspect-[4/5] w-full max-w-2xl overflow-hidden rounded-sm shadow-2xl lg:mx-auto"
    >
      <img
        v-if="selectedUrl"
        :src="selectedUrl"
        :alt="name"
        loading="eager"
        class="h-full w-full object-cover"
      />
      <div
        v-else
        class="h-full w-full bg-gradient-to-br from-rose-ivory via-rose-cream to-rose-blush/50"
      />
    </div>

    <div v-if="items.length > 1" class="mt-8 flex justify-center gap-4">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="h-20 w-20 overflow-hidden rounded-sm border-2 transition"
        :class="
          selectedUrl === item.url
            ? 'border-rose-deep'
            : 'border-transparent opacity-60 hover:opacity-100'
        "
        @pointerenter="preload(item.url)"
        @touchstart.passive="preload(item.url)"
        @click="
          () => {
            preload(item.url);
            selectedUrl = item.url;
          }
        "
      >
        <img
          v-if="item.url"
          :src="item.url"
          :alt="item.alt"
          loading="lazy"
          class="h-full w-full object-cover"
          width="80"
          height="80"
        />
        <div v-else class="h-full w-full bg-rose-cream" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { ProductImage } from "~/lib/types";
import { useImageUrls } from "~/composables/useImageUrls";

const props = defineProps<{
  images: ProductImage[];
  name: string;
}>();

const { publicUrl } = useImageUrls();

const items = computed(() => {
  return (props.images ?? []).slice(0, 5).map((image) => ({
    id: image.id,
    url: publicUrl(image.key),
    alt: image.alt ?? props.name,
    isPrimary: Boolean(image.isPrimary),
  }));
});

const primaryUrl = computed(() => {
  const primary = items.value.find((i) => i.isPrimary && i.url)?.url;
  return primary ?? items.value[0]?.url ?? null;
});

const selectedUrl = ref<string | null>(primaryUrl.value);

watch(primaryUrl, (next) => {
  selectedUrl.value = next;
});

function preload(src?: string | null) {
  if (!src || typeof window === "undefined") return;
  const img = new Image();
  img.src = src;
}
</script>

