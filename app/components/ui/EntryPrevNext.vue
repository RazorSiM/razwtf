<script setup lang="ts">
import type { CatalogueEntry } from '~/composables/useCatalogue'

defineProps<{
  prev: CatalogueEntry | null
  next: CatalogueEntry | null
  previousLabel?: string
  nextLabel?: string
}>()
</script>

<template>
  <nav v-if="prev || next" class="border-rule border-t" aria-label="Entry navigation">
    <div class="wrap grid grid-cols-1 gap-6 py-8 md:grid-cols-2 md:gap-8">
      <div>
        <NuxtLink v-if="prev" :to="prev.path" class="group flex flex-col gap-1.5">
          <span class="text-faint font-mono text-[11px]">{{ previousLabel ?? 'Previous' }}</span>
          <span
            class="font-display text-ink group-hover:text-muted flex items-center gap-2.5 text-[20px] md:text-[22px]"
          >
            <span
              class="inline-block h-[7px] w-[7px] shrink-0"
              :class="prev.accentShape === 'dot' ? 'rounded-full' : ''"
              :style="{ backgroundColor: `rgb(${prev.accentToken})` }"
              aria-hidden="true"
            />
            <span>{{ prev.title }}</span>
          </span>
        </NuxtLink>
      </div>

      <div class="md:text-right">
        <NuxtLink v-if="next" :to="next.path" class="group flex flex-col gap-1.5 md:items-end">
          <span class="text-faint font-mono text-[11px]">{{ nextLabel ?? 'Next' }}</span>
          <span
            class="font-display text-ink group-hover:text-muted flex items-center gap-2.5 text-[20px] md:text-[22px]"
          >
            <span
              class="inline-block h-[7px] w-[7px] shrink-0 md:order-2"
              :class="next.accentShape === 'dot' ? 'rounded-full' : ''"
              :style="{ backgroundColor: `rgb(${next.accentToken})` }"
              aria-hidden="true"
            />
            <span>{{ next.title }}</span>
          </span>
        </NuxtLink>
      </div>
    </div>
  </nav>
</template>
