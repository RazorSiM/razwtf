<script lang="ts" setup>
import type { TocItem } from '~/components/ui/EntryToc.vue'
import { resolveAccentCss } from '~/composables/useCatalogue'
import { formatDate } from '~/utils/formatters'

definePageMeta({ layout: 'default' })

const route = useRoute()

const [{ data: page }, { data: site }, { data: catalogue }] = await Promise.all([
  useAsyncData(`project-${route.path}`, () => queryCollection('projects').path(route.path).first()),
  useAsyncData('site-chrome-project', () => queryCollection('site').first()),
  useCatalogue(),
])

if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })

const accentCss = computed(() => resolveAccentCss(page.value?.accent))
const isRetroguardia = computed(() => route.path.includes('retroguardia'))
const categoryLabel = computed(() => {
  const cat = page.value?.category
  if (cat === 'software') return 'Software'
  if (cat === 'notes') return 'Notes'
  return 'Keycaps'
})

const yearLabel = computed(() => {
  if (page.value?.year) return String(page.value.year)
  return String(new Date(page.value!.date).getUTCFullYear())
})

const heroSrc = computed(() => page.value?.hero ?? page.value?.cover ?? page.value?.image)

const specRows = computed(() => {
  const p = page.value
  if (!p) return []
  const rows: { label: string; value: string }[] = []
  if (p.type) rows.push({ label: 'Type', value: p.type })
  if (p.date) rows.push({ label: 'Released', value: formatDate(new Date(p.date), 'MMM yyyy') })
  if (p.role) rows.push({ label: 'Role', value: p.role })
  if (p.collab) rows.push({ label: 'Collab', value: p.collab })
  if (p.tech?.length) rows.push({ label: 'Stack', value: p.tech.join(' · ') })
  for (const s of p.specs ?? []) {
    if (!rows.some((r) => r.label.toLowerCase() === s.label.toLowerCase())) {
      rows.push(s)
    }
  }
  return rows
})

const tocLinks = computed<TocItem[]>(() => {
  const bodyLinks = ((page.value?.body as { toc?: { links?: TocItem[] } })?.toc?.links ?? []).map((l) => ({
    id: l.id,
    text: l.text,
  }))
  if (page.value?.gallery?.length) {
    bodyLinks.push({ id: 'gallery', text: site.value?.entry.galleryHeading ?? 'Gallery' })
  }
  return bodyLinks
})

const surroundings = computed(() => getCatalogueSurroundings(catalogue.value ?? [], route.path))

const activeId = ref<string | null>(null)
onMounted(() => {
  function onScroll() {
    const linePos = window.innerHeight * 0.28
    let current: string | null = tocLinks.value[0]?.id ?? null
    for (const link of tocLinks.value) {
      const el = document.getElementById(link.id)
      if (el && el.getBoundingClientRect().top - linePos <= 0) current = link.id
    }
    activeId.value = current
  }
  onScroll()
  useEventListener('scroll', onScroll, { passive: true })
  useEventListener('resize', onScroll, { passive: true })
})

useHead(() => (page.value?.head as Record<string, unknown>) ?? {})
const heroAbs = computed(() => {
  const h = heroSrc.value
  return h ? new URL(h, 'https://raz.wtf').href : undefined
})
useSeoMeta({
  title: () => `${page.value?.title} · raz.wtf`,
  description: () => page.value?.description,
  ogImage: heroAbs,
  twitterImage: heroAbs,
})
</script>

<template>
  <article v-if="page" :style="{ '--entry-accent': accentCss }">
    <header class="border-rule border-b pt-6 pb-8 md:pt-11 md:pb-10">
      <div class="wrap">
        <div class="text-muted font-mono text-[11px] md:text-xs">
          <NuxtLink to="/" class="border-rule text-ink border-b pb-[2px]">
            {{ site?.entry.indexLabel ?? 'Index' }}
          </NuxtLink>
          <span class="text-faint mx-2">/</span>
          <span>{{ categoryLabel }}</span>
        </div>

        <div class="text-muted mt-4 flex items-center gap-2 font-mono text-[11px] md:mt-6 md:text-xs">
          <span
            class="inline-block h-[7px] w-[7px]"
            :class="isRetroguardia ? '' : 'rounded-full'"
            :style="{ backgroundColor: `rgb(${accentCss})` }"
            aria-hidden="true"
          />
          <span>
            {{ categoryLabel }} · {{ yearLabel }}
            <template v-if="page.role"> · {{ page.role }}</template>
          </span>
        </div>

        <div class="mt-3.5 grid grid-cols-1 items-end gap-6 md:grid-cols-12 md:gap-12">
          <div class="md:col-span-7">
            <h1
              class="font-display text-ink text-[36px] leading-[1.06] font-medium tracking-[-0.025em] md:text-[56px] md:leading-[1.04]"
            >
              {{ page.title }}
            </h1>
            <p
              v-if="page.description"
              class="text-muted mt-3.5 max-w-[56ch] text-[15px] leading-[1.58] md:mt-4.5 md:text-[17px]"
            >
              {{ page.description }}
            </p>
          </div>

          <div class="md:col-span-5">
            <div v-if="page.swatches?.length" class="mb-4 flex flex-wrap items-center gap-3.5">
              <div
                v-for="sw in page.swatches"
                :key="sw.label"
                class="text-muted flex items-center gap-1.5 font-mono text-[11px]"
              >
                <span class="border-rule inline-block h-3.5 w-3.5 border" :style="{ backgroundColor: sw.hex }" />
                <span>{{ sw.label }}</span>
              </div>
            </div>

            <dl v-if="specRows.length" class="border-rule border-t font-mono text-[11.5px]">
              <div
                v-for="row in specRows"
                :key="row.label"
                class="border-rule flex justify-between gap-4 border-b py-2"
              >
                <dt class="text-faint shrink-0">{{ row.label }}</dt>
                <dd class="text-ink m-0 text-right">{{ row.value }}</dd>
              </div>
            </dl>

            <div v-if="page.links?.length" class="mt-3.5 flex flex-wrap gap-5 font-mono text-[11.5px]">
              <a
                v-for="(link, li) in page.links"
                :key="link.url"
                :href="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="pb-[2px]"
                :class="li === 0 ? 'text-ink border-b-[1.5px]' : 'border-rule text-muted hover:text-ink border-b'"
                :style="li === 0 ? { borderBottomColor: `rgb(${accentCss})` } : undefined"
              >
                {{ link.label ?? link.url }}
              </a>
            </div>
          </div>
        </div>

        <figure v-if="heroSrc" class="mt-7 md:mt-9">
          <div class="border-rule bg-surface overflow-hidden border">
            <NuxtImg
              :src="heroSrc"
              :alt="page.heroCaption ?? page.title"
              :width="1200"
              :height="675"
              decoding="async"
              format="webp"
              class="block h-[230px] w-full object-cover md:h-[520px]"
            />
          </div>
          <figcaption class="text-faint mt-2.5 font-mono text-[11px] md:text-[11.5px]">
            {{ page.heroCaption ?? page.title }}
          </figcaption>
        </figure>
      </div>
    </header>

    <!-- Mobile TOC drawer -->
    <div class="lg:hidden">
      <EntryToc
        :links="tocLinks"
        :active-id
        :heading="site?.entry.tocHeading ?? 'On this page'"
        :sections-suffix="site?.entry.sectionsSuffix"
        :expand-label="site?.entry.expandLabel"
        :accent-css
      />
    </div>

    <div class="border-rule border-b py-7 md:py-13">
      <div class="wrap grid grid-cols-1 gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-16">
        <div class="hidden lg:block">
          <EntryToc
            :links="tocLinks"
            :active-id
            :heading="site?.entry.tocHeading ?? 'On this page'"
            :accent-css
            :extra-links="[{ label: site?.entry.backToIndexLabel ?? 'Back to Index', to: '/', emphasized: true }]"
          />
        </div>

        <div class="prose min-w-0">
          <ContentRenderer :value="page" />
        </div>
      </div>
    </div>

    <section v-if="page.gallery?.length" id="gallery" class="border-rule border-b py-8 md:py-13">
      <div class="wrap">
        <ProjectGallery
          :groups="page.gallery"
          :heading="site?.entry.galleryHeading"
          :all-label="site?.entry.galleryAllLabel"
          :accent-css
        />
      </div>
    </section>

    <EntryPrevNext
      :prev="surroundings.prev"
      :next="surroundings.next"
      :previous-label="site?.entry.previousLabel"
      :next-label="site?.entry.nextLabel"
    />
  </article>
</template>
