<script lang="ts" setup>
import { isEntryCategory, type EntryCategory } from '~/composables/useCatalogue'
import { CHIP_SOCIALS, isExternal } from '~/utils/constants'

definePageMeta({ layout: 'default' })

const route = useRoute()
const router = useRouter()

const [{ data: home }, { data: entries }] = await Promise.all([
  useAsyncData('home-page', () => queryCollection('home').first()),
  useCatalogue(),
])

type FilterKey = 'all' | EntryCategory

const activeFilter = computed<FilterKey>(() => {
  const q = route.query.cat
  return isEntryCategory(q) ? q : 'all'
})

function setFilter(next: FilterKey) {
  if (next === 'all') {
    const { cat: _cat, ...rest } = route.query
    router.replace({ query: rest })
    return
  }
  router.replace({ query: { ...route.query, cat: next } })
}

const allEntries = computed(() => entries.value ?? [])

const counts = computed(() => ({
  all: allEntries.value.length,
  software: allEntries.value.filter((e) => e.category === 'software').length,
  cad: allEntries.value.filter((e) => e.category === 'cad').length,
  keycaps: allEntries.value.filter((e) => e.category === 'keycaps').length,
  notes: allEntries.value.filter((e) => e.category === 'notes').length,
}))

const featuredEntries = computed(() => {
  if (activeFilter.value === 'all') {
    return allEntries.value.filter((e) => e.featured).slice(0, 4)
  }
  return allEntries.value.filter((e) => e.category === activeFilter.value)
})

const archiveEntries = computed(() => {
  if (activeFilter.value !== 'all') return []
  const featuredPaths = new Set(featuredEntries.value.map((e) => e.path))
  return allEntries.value.filter((e) => !featuredPaths.has(e.path)).slice(0, 5)
})

const yearSpan = computed(() => {
  if (!allEntries.value.length) return ''
  const years = allEntries.value.map((e) => e.year)
  const max = Math.max(...years)
  const min = Math.min(...years)
  return max === min ? String(max) : `${max} · ${min}`
})

const filterTabs = computed(() => {
  const f = home.value?.filters
  if (!f) return []
  return [
    { key: 'all' as const, label: `${f.allLabel} (${counts.value.all})` },
    { key: 'software' as const, label: `${f.softwareLabel} (${counts.value.software})` },
    { key: 'cad' as const, label: `${f.cadLabel} (${counts.value.cad})` },
    { key: 'keycaps' as const, label: `${f.keycapsLabel} (${counts.value.keycaps})` },
    {
      key: 'notes' as const,
      label: counts.value.notes > 0 ? `${f.notesLabel} (${counts.value.notes})` : f.notesLabel,
    },
  ]
})

useSeoMeta({
  title: () => home.value?.seo?.title ?? home.value?.title ?? 'raz.wtf',
  description: () => home.value?.seo?.description ?? home.value?.description ?? '',
})
</script>

<template>
  <div v-if="home">
    <!-- ================= HERO ================= -->
    <section class="border-rule border-b pt-5 pb-7 md:pt-10 md:pb-12" aria-label="Introduction">
      <div class="wrap">
        <HeroAsciiLogo :coords="home.hero.coords" :caption="home.hero.fieldCaption" />

        <div class="mt-5 grid grid-cols-1 items-end gap-3 md:mt-8 md:grid-cols-12 md:gap-10">
          <h1
            class="font-display text-ink text-[36px] leading-[1.06] font-medium tracking-[-0.025em] md:col-span-7 md:text-[58px] md:leading-[1.04]"
          >
            {{ home.hero.headline }}
          </h1>
          <p class="text-muted text-[14px] leading-[1.6] md:col-span-5 md:text-[16px]">
            {{ home.hero.lead }}
          </p>
        </div>
      </div>
    </section>

    <!-- ================= FILTER BAR ================= -->
    <section id="work" class="border-rule border-b" aria-label="Category filters">
      <div class="wrap flex flex-col gap-3 py-3.5 md:flex-row md:items-center md:justify-between md:py-5">
        <span class="text-muted hidden font-mono text-xs md:inline">
          {{ home.filters.heading }}
        </span>

        <div class="flex gap-5 overflow-x-auto font-mono text-[11.5px] md:gap-6 md:text-xs" role="tablist">
          <button
            v-for="tab in filterTabs"
            :key="tab.key"
            type="button"
            role="tab"
            :aria-selected="activeFilter === tab.key"
            class="cursor-pointer pb-1 whitespace-nowrap"
            :class="activeFilter === tab.key ? 'border-ink text-ink border-b-[1.5px]' : 'text-muted hover:text-ink'"
            @click="setFilter(tab.key)"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>
    </section>

    <!-- ================= FEATURED SPREADS ================= -->
    <div v-if="featuredEntries.length">
      <section
        v-for="(entry, i) in featuredEntries"
        :key="entry.path"
        class="border-rule border-b py-7 md:py-14"
        :aria-label="entry.title"
      >
        <div class="wrap grid grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-10">
          <div :class="i % 2 === 1 ? 'md:order-2 md:col-span-8' : 'md:col-span-8'">
            <NuxtLink :to="entry.path" class="block">
              <div
                v-if="entry.image"
                class="border-rule overflow-hidden border"
                :class="entry.darkMat ? 'bg-[#0a0b0e] p-2.5 md:p-4' : 'bg-surface'"
              >
                <NuxtImg
                  :src="entry.image"
                  :alt="entry.title"
                  :width="1120"
                  :height="630"
                  :loading="i === 0 ? 'eager' : 'lazy'"
                  decoding="async"
                  format="webp"
                  class="block h-[210px] w-full object-cover md:h-[420px]"
                />
              </div>
            </NuxtLink>
          </div>

          <div :class="i % 2 === 1 ? 'md:order-1 md:col-span-4' : 'md:col-span-4'">
            <div class="text-muted flex items-center gap-2 font-mono text-[11px] md:text-xs">
              <span
                class="inline-block h-[7px] w-[7px] shrink-0"
                :class="entry.accentShape === 'dot' ? 'rounded-full' : ''"
                :style="{ backgroundColor: `rgb(${entry.accentToken})` }"
                aria-hidden="true"
              />
              <span>{{ entry.categoryLabel }} / {{ entry.year }}</span>
            </div>

            <h2
              class="font-display text-ink mt-2 text-[30px] leading-[1.08] font-medium tracking-[-0.02em] md:mt-3 md:text-[40px] md:leading-[1.06]"
            >
              <NuxtLink :to="entry.path" class="hover:opacity-80">
                {{ entry.title }}
              </NuxtLink>
            </h2>

            <p class="text-muted mt-2.5 text-[14px] leading-[1.6] md:mt-3.5 md:text-[14.5px]">
              {{ entry.description }}
            </p>

            <div v-if="entry.swatches.length" class="mt-3.5 flex gap-1.5 md:mt-4.5">
              <span
                v-for="sw in entry.swatches"
                :key="sw.label"
                :title="sw.label"
                class="border-rule inline-block h-[15px] w-[15px] border md:h-4 md:w-4"
                :style="{ backgroundColor: sw.hex }"
              />
            </div>

            <dl
              v-if="entry.specs.length"
              class="border-rule mt-4 border-t font-mono text-[11px] md:mt-5 md:text-[11.5px]"
            >
              <div
                v-for="row in entry.specs"
                :key="row.label"
                class="border-rule flex justify-between gap-4 border-b py-[7px] md:py-2"
              >
                <dt class="text-faint shrink-0">{{ row.label }}</dt>
                <dd class="text-ink m-0 text-right">{{ row.value }}</dd>
              </div>
            </dl>

            <div class="mt-4 md:mt-5">
              <NuxtLink
                :to="entry.path"
                class="text-ink inline-block border-b-[1.5px] pb-[2px] font-mono text-[11.5px] md:pb-[3px] md:text-xs"
                :style="{ borderBottomColor: `rgb(${entry.accentToken})` }"
              >
                {{ entry.ctaLabel }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>
    </div>

    <section v-else class="border-rule border-b py-14" aria-label="No matching entries">
      <div class="wrap text-muted font-mono text-sm">No entries in this category yet.</div>
    </section>

    <!-- ================= ARCHIVE & EARLIER BUILDS ================= -->
    <section
      v-if="archiveEntries.length"
      class="border-rule border-b py-7 md:py-13"
      aria-label="Archive and earlier builds"
    >
      <div class="wrap">
        <h2 class="font-display text-ink mb-3.5 text-[22px] font-medium tracking-[-0.015em] md:mb-5.5 md:text-[30px]">
          {{ home.archiveSection.heading }}
        </h2>

        <div class="border-rule border-t">
          <ArchiveRow v-for="entry in archiveEntries" :key="entry.path" :entry date-format="year" />
        </div>

        <div class="flex items-center justify-between pt-3.5 font-mono text-[11px] md:pt-4.5 md:text-xs">
          <NuxtLink to="/archive" class="border-ink text-ink border-b-[1.5px] pb-[2px]">
            {{ home.archiveSection.browseLabel }}
          </NuxtLink>
          <span class="text-faint tabular-nums">{{ yearSpan }}</span>
        </div>
      </div>
    </section>

    <!-- ================= ABOUT TEASER ================= -->
    <section id="about" class="py-8 md:py-14" aria-label="About">
      <div class="wrap grid grid-cols-1 items-start gap-5 md:grid-cols-12 md:gap-11">
        <div class="md:col-span-4">
          <div class="border-rule bg-surface overflow-hidden border">
            <NuxtImg
              :src="home.about.image"
              :alt="home.about.imageAlt"
              :width="800"
              :height="600"
              loading="lazy"
              decoding="async"
              format="webp"
              class="block h-[185px] w-full object-cover md:aspect-[4/3] md:h-auto"
            />
          </div>
          <p class="text-faint mt-2 font-mono text-[10.5px] md:mt-2.5 md:text-[11px]">
            {{ home.about.imageCaption }}
          </p>
        </div>

        <div class="md:col-span-8">
          <h2 class="font-display text-ink text-[26px] font-medium tracking-[-0.015em] md:text-[36px]">
            {{ home.about.heading }}
          </h2>

          <div
            class="about-teaser text-muted mt-3 max-w-[58ch] space-y-3 text-[14px] leading-[1.62] md:mt-4 md:text-[15px] md:leading-[1.65]"
          >
            <ContentRenderer :value="home" />
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-x-4.5 gap-y-2 font-mono text-[11.5px] md:mt-5.5 md:text-xs">
            <NuxtLink
              to="/about"
              class="text-ink border-b-[1.5px] pb-[2px]"
              :style="{ borderBottomColor: 'rgb(var(--proj-noctu))' }"
            >
              {{ home.about.ctaLabel }}
            </NuxtLink>

            <a
              v-for="s in CHIP_SOCIALS"
              :key="s.key"
              :href="s.url"
              :target="isExternal(s.url) ? '_blank' : undefined"
              :rel="isExternal(s.url) ? 'noopener noreferrer' : undefined"
              class="text-muted hover:text-ink"
            >
              {{ s.label }}
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.about-teaser :deep(strong) {
  color: rgb(var(--ink));
  font-weight: 500;
}
</style>
