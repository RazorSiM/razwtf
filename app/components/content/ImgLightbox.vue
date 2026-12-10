<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src: string
    alt?: string
    width?: number
    height?: number
    quality?: number
  }>(),
  {
    alt: 'image',
    width: 1200,
    height: 800,
    quality: 75,
  },
)

const { openLightbox } = injectLightbox()
const portrait = computed(() => props.height > props.width)

function open() {
  openLightbox([{ src: props.src, alt: props.alt, caption: props.alt }], 0)
}
</script>

<template>
  <figure class="my-7">
    <button
      type="button"
      class="figbox border-rule bg-surface block w-full cursor-zoom-in overflow-hidden border p-0 text-left"
      :class="{ 'mx-auto max-w-[28rem]': portrait }"
      :aria-label="`Open ${alt} full size`"
      @click="open"
    >
      <NuxtImg :src :alt :width :height :quality format="webp" class="block h-auto w-full" />
    </button>
    <figcaption v-if="alt && alt !== 'image'" class="text-faint mt-2 font-mono text-[11.5px]">
      {{ alt }}
    </figcaption>
  </figure>
</template>
