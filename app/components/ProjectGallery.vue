<script setup lang="ts">
interface GalleryImage {
  src: string
  alt?: string
  name?: string
  width?: number
  height?: number
}

interface GalleryGroup {
  description?: string
  images: GalleryImage[]
}

const props = defineProps<{
  groups: GalleryGroup[]
  heading?: string
  allLabel?: string
  accentCss?: string
}>()

const { openLightbox } = injectLightbox()
const activeGroup = ref<string>('all')

const groupNames = computed(() => props.groups.map((g) => g.description).filter((d): d is string => Boolean(d)))

const visibleGroups = computed(() => {
  if (activeGroup.value === 'all') return props.groups
  return props.groups.filter((g) => g.description === activeGroup.value)
})

const flatItems = computed(() =>
  props.groups.flatMap((g) =>
    (g.images ?? []).map((img) => ({
      src: img.src,
      alt: img.alt,
      caption: img.name || img.alt || g.description,
    })),
  ),
)

const groupIndexMap = computed(() => {
  const map = new Map<GalleryGroup, number>()
  let acc = 0
  for (const g of props.groups) {
    map.set(g, acc)
    acc += g.images?.length ?? 0
  }
  return map
})

const TILE_H = 480
const tileWidth = (img: GalleryImage) => Math.round((TILE_H * (img.width ?? 4)) / (img.height ?? 3))
</script>

<template>
  <div>
    <div class="mb-6 flex flex-wrap items-baseline justify-between gap-4">
      <h2 class="font-display text-ink text-[30px] font-medium tracking-[-0.015em] md:text-[32px]">
        {{ heading ?? 'Gallery' }}
      </h2>

      <div v-if="groupNames.length > 1" class="flex flex-wrap gap-5 font-mono text-xs">
        <button
          type="button"
          class="cursor-pointer pb-[3px]"
          :class="activeGroup === 'all' ? 'text-ink border-b-[1.5px]' : 'text-muted hover:text-ink'"
          :style="activeGroup === 'all' ? { borderBottomColor: `rgb(${accentCss ?? 'var(--ink)'})` } : undefined"
          @click="activeGroup = 'all'"
        >
          {{ allLabel ?? 'All' }}
        </button>
        <button
          v-for="name in groupNames"
          :key="name"
          type="button"
          class="cursor-pointer pb-[3px]"
          :class="activeGroup === name ? 'text-ink border-b-[1.5px]' : 'text-muted hover:text-ink'"
          :style="activeGroup === name ? { borderBottomColor: `rgb(${accentCss ?? 'var(--ink)'})` } : undefined"
          @click="activeGroup = name"
        >
          {{ name }}
        </button>
      </div>
    </div>

    <div class="space-y-8">
      <div v-for="(group, gi) in visibleGroups" :key="group.description ?? `group-${gi}`">
        <div
          v-if="activeGroup === 'all' && group.description && groupNames.length > 1"
          class="text-faint mb-3 font-mono text-[11px]"
        >
          {{ group.description }}
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <figure v-for="(image, ii) in group.images" :key="image.src" class="m-0">
            <button
              type="button"
              class="border-rule bg-surface hover:border-ink/50 block w-full cursor-zoom-in overflow-hidden border p-0 text-left"
              :aria-label="`Open ${image.name || image.alt || 'image'} full size`"
              @click="openLightbox(flatItems, (groupIndexMap.get(group) ?? 0) + ii)"
            >
              <NuxtImg
                :src="image.src"
                :alt="image.alt ?? ''"
                :width="tileWidth(image)"
                :height="TILE_H"
                loading="lazy"
                decoding="async"
                format="webp"
                class="block aspect-[4/3] w-full object-cover"
              />
            </button>
            <figcaption v-if="image.name || image.alt" class="text-faint mt-2 font-mono text-[11px]">
              {{ image.name || image.alt }}
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  </div>
</template>
