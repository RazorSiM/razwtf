<script lang="ts" setup>
import { CATEGORY_LABELS, resolveAccentCss } from '~/composables/useCatalogue'
import { extractText, formatDate, readingTime } from '~/utils/formatters'

definePageMeta({ layout: 'default' })

interface TocLink {
  id: string
  text: string
  depth: number
}

const route = useRoute()

const [{ data: page }, { data: site }, { data: catalogue }] = await Promise.all([
  useAsyncData(`post-${route.path}`, () => queryCollection('posts').path(route.path).first()),
  useAsyncData('site-chrome-post', () => queryCollection('site').first()),
  useCatalogue(),
])

if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Note not found', fatal: true })

const accentCss = computed(() => resolveAccentCss(page.value?.accent))
const categoryLabel = computed(() => CATEGORY_LABELS[page.value?.category ?? 'notes'])

const tocLinks = computed<TocLink[]>(() => {
  const links = (page.value?.body as { toc?: { links?: TocLink[] } })?.toc?.links
  return Array.isArray(links) ? links : []
})

const sidebarExtraLinks = computed(() => [
  ...(page.value?.links ?? []).map((l) => ({ label: l.label ?? l.url, to: l.url, external: true })),
  ...(page.value?.repos ?? []).map((r) => ({ label: r.label ?? r.url, to: r.url, external: true })),
  { label: site.value?.entry.backToIndexLabel ?? 'Back to Index', to: '/', emphasized: true },
])

const isoDate = computed(() => {
  const d = new Date(page.value!.date)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
})

const formattedDate = computed(() => formatDate(new Date(page.value!.date), 'd MMM yyyy'))

const readMinutes = computed(() => {
  const text = extractText(page.value?.body).trim()
  if (!text) return null
  const mins = readingTime(text)
  return Number.isFinite(mins) && mins >= 1 ? mins : null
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

const SITE_ORIGIN = 'https://raz.wtf'
const coverUrl = computed(() => {
  const cover = page.value?.cover
  if (!cover) return undefined
  return /^https?:\/\//.test(cover) ? cover : `${SITE_ORIGIN}${cover.startsWith('/') ? cover : `/${cover}`}`
})

useSeoMeta({
  title: () => `${page.value?.title} · raz.wtf`,
  description: () => page.value?.description ?? '',
  ogType: 'article',
  ogTitle: () => page.value?.title ?? '',
  ogDescription: () => page.value?.description ?? '',
  twitterTitle: () => page.value?.title ?? '',
  twitterDescription: () => page.value?.description ?? '',
  ...(coverUrl.value
    ? {
        ogImage: () => coverUrl.value,
        twitterImage: () => coverUrl.value,
        ogImageAlt: () => page.value?.title ?? '',
        twitterImageAlt: () => page.value?.title ?? '',
      }
    : {}),
})
</script>

<template>
  <article v-if="page" :style="{ '--entry-accent': accentCss }">
    <header class="border-rule border-b pt-6 pb-6 md:pt-11 md:pb-10">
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
            class="inline-block h-[7px] w-[7px] rounded-full"
            :style="{ backgroundColor: `rgb(${accentCss})` }"
            aria-hidden="true"
          />
          <span>
            {{ categoryLabel }} · <time :datetime="isoDate">{{ formattedDate }}</time>
            <template v-if="readMinutes"> · {{ readMinutes }} {{ site?.entry.readSuffix }}</template>
          </span>
        </div>

        <h1
          class="font-display text-ink mt-2.5 max-w-[960px] text-[32px] leading-[1.1] font-medium tracking-[-0.02em] md:mt-3.5 md:text-[50px] md:leading-[1.08]"
        >
          {{ page.title }}
        </h1>

        <p
          v-if="page.description"
          class="text-muted mt-3 max-w-[68ch] text-[15px] leading-[1.55] md:mt-4.5 md:text-[18px]"
        >
          {{ page.description }}
        </p>

        <div
          v-if="page.stack?.length || page.links?.length || page.repos?.length || page.tags?.length"
          class="border-rule text-muted mt-4 flex flex-col justify-between gap-2 border-t pt-3 font-mono text-[10.5px] md:mt-7 md:flex-row md:flex-wrap md:gap-6 md:pt-4.5 md:text-[11.5px]"
        >
          <span v-if="page.stack?.length">
            <span class="text-faint hidden md:inline">{{ site?.entry.stackLabel }} </span>
            {{ page.stack.join(' · ') }}
          </span>
          <span v-if="page.links?.length">
            <span class="text-faint">{{ site?.entry.linksLabel }} </span>
            <template v-for="(link, li) in page.links" :key="link.url">
              <a
                :href="link.url"
                target="_blank"
                rel="noopener noreferrer"
                class="text-ink border-b pb-[1px] hover:opacity-80"
                :style="{ borderBottomColor: `rgb(${accentCss})` }"
              >
                {{ link.label ?? link.url }}
              </a>
              <span v-if="li < page.links.length - 1" aria-hidden="true"> · </span>
            </template>
          </span>
          <span v-if="page.repos?.length" class="hidden md:inline">
            <span class="text-faint">{{ site?.entry.reposLabel }} </span>
            <template v-for="(repo, ri) in page.repos" :key="repo.url">
              <a :href="repo.url" target="_blank" rel="noopener noreferrer" class="hover:text-ink">
                {{ repo.label ?? repo.url }}
              </a>
              <span v-if="ri < page.repos.length - 1" aria-hidden="true"> · </span>
            </template>
          </span>
          <span v-if="page.tags?.length" class="hidden md:inline">
            <span class="text-faint">{{ site?.entry.tagsLabel }} </span>
            {{ page.tags.join(' · ') }}
          </span>
        </div>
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

    <div class="wrap grid grid-cols-1 gap-10 py-7 md:py-13 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-16">
      <div class="hidden lg:block">
        <EntryToc
          :links="tocLinks"
          :active-id
          :heading="site?.entry.tocHeading ?? 'On this page'"
          :accent-css
          :extra-links="sidebarExtraLinks"
        />
      </div>

      <div class="prose min-w-0">
        <ContentRenderer :value="page" />
      </div>
    </div>

    <!-- Author sign-off -->
    <section class="border-rule border-t py-7 md:py-10">
      <div class="wrap flex flex-col justify-between gap-4 md:flex-row md:items-baseline">
        <div>
          <div class="font-display text-ink text-[19px] md:text-[22px]">
            {{ site?.author.name }}
          </div>
          <p class="text-muted mt-1.5 max-w-[62ch] text-[13px] md:text-[14px]">
            {{ site?.author.bio }}
          </p>
        </div>
        <NuxtLink
          to="/archive"
          class="text-ink w-fit border-b-[1.5px] pb-[2px] font-mono text-xs whitespace-nowrap"
          :style="{ borderBottomColor: `rgb(${accentCss})` }"
        >
          {{ site?.entry.allEntriesLabel ?? 'All entries' }}
        </NuxtLink>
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
