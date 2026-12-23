<script setup lang="ts">
import type { CatalogueEntry } from '~/composables/useCatalogue'

defineProps<{
  entry: CatalogueEntry
  dateFormat?: 'year' | 'monthYear'
}>()
</script>

<template>
  <NuxtLink
    :to="entry.path"
    class="border-rule hover:bg-surface block border-b py-3.5 md:grid md:grid-cols-[132px_1.25fr_2fr_136px_80px] md:items-center md:gap-6 md:px-2.5 md:py-4.5"
  >
    <div class="flex items-center gap-3 md:contents">
      <div
        v-if="entry.image"
        class="border-rule bg-surface h-10 w-14 shrink-0 overflow-hidden border md:h-[82px] md:w-[132px]"
      >
        <NuxtImg
          :src="entry.image"
          :alt="entry.title"
          :width="280"
          :height="176"
          loading="lazy"
          decoding="async"
          format="webp"
          class="block h-full w-full object-cover"
        />
      </div>
      <div
        v-else
        class="border-rule bg-surface h-10 w-14 shrink-0 border md:h-[82px] md:w-[132px]"
        aria-hidden="true"
      />

      <div class="min-w-0 flex-1 md:contents">
        <span class="font-display text-ink block text-[18px] leading-[1.15] font-medium md:text-[22px]">
          {{ entry.title }}
        </span>

        <span class="text-muted hidden text-[14px] leading-[1.5] md:block">
          {{ entry.description }}
        </span>

        <div
          class="text-muted mt-0.5 flex items-center gap-2 font-mono text-[10.5px] whitespace-nowrap md:mt-0 md:text-xs"
        >
          <span
            class="inline-block h-[5px] w-[5px] shrink-0 md:h-[6px] md:w-[6px]"
            :class="entry.accentShape === 'dot' ? 'rounded-full' : ''"
            :style="{ backgroundColor: `rgb(${entry.accentToken})` }"
            aria-hidden="true"
          />
          <span>{{ entry.categoryLabel }}</span>
          <span class="md:hidden" aria-hidden="true">·</span>
          <span class="md:hidden">{{ dateFormat === 'monthYear' ? entry.monthYear : entry.year }}</span>
        </div>

        <span class="text-faint hidden text-right font-mono text-xs tabular-nums md:block">
          {{ dateFormat === 'monthYear' ? entry.monthYear : entry.year }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>
