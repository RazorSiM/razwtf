<script lang="ts" setup>
import { isEntryCategory, type EntryCategory } from '~/composables/useCatalogue'
import { slugifyTag } from '~/utils/tags'

definePageMeta({ layout: 'default' })

const PAGE_SIZE = 12

const route = useRoute()
const router = useRouter()

const [{ data: site }, { data: entries }] = await Promise.all([
  useAsyncData('site-archive', () => queryCollection('site').first()),
  useCatalogue(),
])

type FilterKey = 'all' | EntryCategory

const activeCategory = computed<FilterKey>(() => {
  const q = route.query.cat
  return isEntryCategory(q) ? q : 'all'
})

const activeTag = computed<string | null>(() => {
  const t = route.query.tag
  return typeof t === 'string' && t.length ? t : null
})

const currentPage = computed(() => {
  const p = Number(route.query.page ?? 1)
  return Number.isFinite(p) && p >= 1 ? Math.floor(p) : 1
})

function setCategory(cat: FilterKey) {
  const query: Record<string, string> = {}
  if (cat !== 'all') query.cat = cat
  if (activeTag.value) query.tag = activeTag.value
  router.replace({ query })
}

function toggleTag(tag: string) {
  const slug = slugifyTag(tag)
  const query: Record<string, string> = {}
  if (activeCategory.value !== 'all') query.cat = activeCategory.value
  if (activeTag.value !== slug) query.tag = slug
  router.replace({ query })
}

function setPage(page: number) {
  const query: Record<string, string> = {}
  if (activeCategory.value !== 'all') query.cat = activeCategory.value
  if (activeTag.value) query.tag = activeTag.value
  if (page > 1) query.page = String(page)
  router.replace({ query })
}

const allEntries = computed(() => (entries.value ?? []).toSorted((a, b) => +b.date - +a.date))

const counts = computed(() => ({
  all: allEntries.value.length,
  software: allEntries.value.filter((e) => e.category === 'software').length,
  cad: allEntries.value.filter((e) => e.category === 'cad').length,
  keycaps: allEntries.value.filter((e) => e.category === 'keycaps').length,
  notes: allEntries.value.filter((e) => e.category === 'notes').length,
}))

const allTags = computed(() => {
  const seen = new Map<string, string>()
  for (const entry of allEntries.value) {
    for (const tag of entry.tags) {
      const slug = slugifyTag(tag)
      if (!seen.has(slug)) seen.set(slug, tag)
    }
  }
  return [...seen.entries()].map(([slug, label]) => ({ slug, label })).slice(0, 10)
})

const filteredEntries = computed(() =>
  allEntries.value.filter((entry) => {
    if (activeCategory.value !== 'all' && entry.category !== activeCategory.value) return false
    if (activeTag.value && !entry.tags.some((t) => slugifyTag(t) === activeTag.value)) return false
    return true
  }),
)

const totalPages = computed(() => Math.max(1, Math.ceil(filteredEntries.value.length / PAGE_SIZE)))
const safePage = computed(() => Math.min(currentPage.value, totalPages.value))

const pagedEntries = computed(() => {
  const start = (safePage.value - 1) * PAGE_SIZE
  return filteredEntries.value.slice(start, start + PAGE_SIZE)
})

const groupedByYear = computed(() => {
  const groups = new Map<number, typeof pagedEntries.value>()
  for (const entry of pagedEntries.value) {
    const list = groups.get(entry.year) ?? []
    list.push(entry)
    groups.set(entry.year, list)
  }
  return [...groups.entries()].map(([year, items]) => ({ year, items }))
})

const rangeStart = computed(() => (filteredEntries.value.length === 0 ? 0 : (safePage.value - 1) * PAGE_SIZE + 1))
const rangeEnd = computed(() => Math.min(safePage.value * PAGE_SIZE, filteredEntries.value.length))

useSeoMeta({
  title: () => `${site.value?.archive.title ?? 'Archive'} · raz.wtf`,
  description: () => site.value?.archive.subtitle ?? '',
})
</script>

<template>
  <div>
    <section class="border-rule border-b pt-9 pb-8 md:pt-11" aria-label="Archive filters">
      <div class="wrap">
        <div class="text-muted font-mono text-xs">
          <NuxtLink to="/" class="border-rule text-ink border-b pb-[2px]">
            {{ site?.entry.indexLabel ?? 'Index' }}
          </NuxtLink>
          <span class="text-faint mx-2">/</span>
          <span>{{ site?.archive.title ?? 'Archive' }}</span>
        </div>

        <div class="mt-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h1 class="font-display text-ink text-[38px] leading-[1.05] font-medium tracking-[-0.02em] md:text-[52px]">
              {{ site?.archive.title ?? 'Archive' }}
            </h1>
            <p class="text-muted mt-3 text-[15px] leading-[1.55] md:text-[16px]">
              {{ site?.archive.subtitle }}
            </p>
          </div>

          <div v-if="groupedByYear.length" class="text-muted flex items-center gap-3.5 font-mono text-xs">
            <span class="text-faint">{{ site?.archive.jumpLabel }}</span>
            <a
              v-for="(group, gi) in groupedByYear"
              :key="group.year"
              :href="`#year-${group.year}`"
              :class="gi === 0 ? 'border-rule text-ink border-b pb-[2px]' : 'text-muted hover:text-ink pb-[2px]'"
            >
              {{ group.year }}
            </a>
          </div>
        </div>

        <div class="border-rule mt-7 flex flex-col justify-between gap-4 border-t pt-4.5 lg:flex-row lg:items-center">
          <div class="flex gap-6 overflow-x-auto font-mono text-xs">
            <button
              type="button"
              class="cursor-pointer pb-1 whitespace-nowrap"
              :class="activeCategory === 'all' ? 'border-ink text-ink border-b-[1.5px]' : 'text-muted hover:text-ink'"
              @click="setCategory('all')"
            >
              All ({{ counts.all }})
            </button>
            <button
              type="button"
              class="cursor-pointer pb-1 whitespace-nowrap"
              :class="
                activeCategory === 'software' ? 'border-ink text-ink border-b-[1.5px]' : 'text-muted hover:text-ink'
              "
              @click="setCategory('software')"
            >
              Software ({{ counts.software }})
            </button>
            <button
              type="button"
              class="cursor-pointer pb-1 whitespace-nowrap"
              :class="activeCategory === 'cad' ? 'border-ink text-ink border-b-[1.5px]' : 'text-muted hover:text-ink'"
              @click="setCategory('cad')"
            >
              CAD / Design ({{ counts.cad }})
            </button>
            <button
              type="button"
              class="cursor-pointer pb-1 whitespace-nowrap"
              :class="
                activeCategory === 'keycaps' ? 'border-ink text-ink border-b-[1.5px]' : 'text-muted hover:text-ink'
              "
              @click="setCategory('keycaps')"
            >
              Keycaps ({{ counts.keycaps }})
            </button>
            <button
              type="button"
              class="cursor-pointer pb-1 whitespace-nowrap"
              :class="activeCategory === 'notes' ? 'border-ink text-ink border-b-[1.5px]' : 'text-muted hover:text-ink'"
              @click="setCategory('notes')"
            >
              {{ counts.notes > 0 ? `Notes (${counts.notes})` : 'Notes' }}
            </button>
          </div>

          <div class="flex flex-wrap gap-2 font-mono text-[11px]">
            <button
              v-for="tag in allTags"
              :key="tag.slug"
              type="button"
              class="cursor-pointer border px-2.5 py-1"
              :class="
                activeTag === tag.slug
                  ? 'border-ink bg-ink text-ground font-medium'
                  : 'border-rule text-muted hover:text-ink'
              "
              @click="toggleTag(tag.label)"
            >
              {{ tag.label }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <div v-if="groupedByYear.length" class="py-6 md:py-10">
      <section
        v-for="group in groupedByYear"
        :key="group.year"
        :id="`year-${group.year}`"
        class="wrap py-5 md:py-6"
        :aria-label="`Year ${group.year}`"
      >
        <div class="border-rule flex items-baseline justify-between border-b pb-3 font-mono text-xs">
          <span class="text-ink font-medium tabular-nums">{{ group.year }}</span>
          <span class="text-faint tabular-nums">
            {{ group.items.length }}
            {{ group.items.length === 1 ? site?.archive.entriesSingular : site?.archive.entriesPlural }}
          </span>
        </div>

        <ArchiveRow v-for="entry in group.items" :key="entry.path" :entry date-format="monthYear" />
      </section>
    </div>

    <section v-else class="wrap text-muted py-14 font-mono text-sm" aria-label="Archive empty state">
      {{ site?.archive.emptyState }}
    </section>

    <div class="wrap flex flex-wrap items-center justify-between gap-4 pt-4 pb-10 font-mono text-xs">
      <span class="text-muted tabular-nums">
        {{ site?.archive.showingPrefix }} {{ rangeStart }} {{ site?.archive.showingTo }} {{ rangeEnd }}
        {{ site?.archive.showingOf }} {{ filteredEntries.length }}
        {{ filteredEntries.length === 1 ? site?.archive.entriesSingular : site?.archive.entriesPlural }}
      </span>

      <div class="flex items-center gap-4.5">
        <button
          type="button"
          :disabled="safePage <= 1"
          :class="safePage <= 1 ? 'text-faint cursor-default' : 'text-ink cursor-pointer hover:opacity-75'"
          @click="setPage(safePage - 1)"
        >
          {{ site?.archive.previousLabel }}
        </button>
        <span class="text-ink tabular-nums">
          {{ site?.archive.pageLabel }} {{ safePage }} {{ site?.archive.pageOf }} {{ totalPages }}
        </span>
        <button
          type="button"
          :disabled="safePage >= totalPages"
          :class="safePage >= totalPages ? 'text-faint cursor-default' : 'text-ink cursor-pointer hover:opacity-75'"
          @click="setPage(safePage + 1)"
        >
          {{ site?.archive.nextLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
