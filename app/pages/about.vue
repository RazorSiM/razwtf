<script lang="ts" setup>
import type { TocItem } from '~/components/ui/EntryToc.vue'
import { ABOUT_SOCIALS, isExternal } from '~/utils/constants'

definePageMeta({ layout: 'default' })

const [{ data: page }, { data: site }] = await Promise.all([
  useAsyncData('about-page', () => queryCollection('about').first()),
  useAsyncData('site-chrome-about', () => queryCollection('site').first()),
])

const qaContainer = ref<HTMLElement | null>(null)
const tocLinks = ref<TocItem[]>([])
const activeId = ref<string | null>(null)

function slugifyQuestion(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

onMounted(() => {
  const container = qaContainer.value
  if (container) {
    const quotes = container.querySelectorAll('blockquote')
    const items: TocItem[] = []
    quotes.forEach((bq, idx) => {
      const text = (bq.textContent ?? '').trim()
      if (!text) return
      const id = slugifyQuestion(text) || `q-${idx + 1}`
      bq.id = id
      items.push({ id, text })
    })
    tocLinks.value = items
    activeId.value = items[0]?.id ?? null
  }

  function onScroll() {
    const linePos = window.innerHeight * 0.28
    let current: string | null = tocLinks.value[0]?.id ?? null
    for (const link of tocLinks.value) {
      const el = document.getElementById(link.id)
      if (el && el.getBoundingClientRect().top - linePos <= 0) current = link.id
    }
    activeId.value = current
  }
  useEventListener('scroll', onScroll, { passive: true })
  useEventListener('resize', onScroll, { passive: true })
})

useSeoMeta({
  title: () => page.value?.seo?.title ?? `${page.value?.title} · raz.wtf`,
  description: () => page.value?.description,
})
</script>

<template>
  <article v-if="page">
    <header class="border-rule border-b pt-6 pb-7 md:pt-11 md:pb-10">
      <div class="wrap">
        <div class="text-muted font-mono text-[11px] md:text-xs">
          <NuxtLink to="/" class="border-rule text-ink border-b pb-[2px]">
            {{ site?.entry.indexLabel ?? 'Index' }}
          </NuxtLink>
          <span class="text-faint mx-2">/</span>
          <span>{{ page.eyebrow }}</span>
        </div>

        <h1
          class="font-display text-ink mt-4 text-[36px] leading-[1.06] font-medium tracking-[-0.025em] md:mt-4.5 md:text-[56px] md:leading-[1.05]"
        >
          {{ page.nameBefore }}{{ page.nameEm }}{{ page.nameAfter }}
        </h1>

        <div class="text-muted mt-2.5 font-mono text-[11.5px] md:mt-3 md:text-[12.5px]">
          {{ page.roleBefore }}{{ page.roleEm }}
        </div>

        <p class="text-muted mt-3.5 max-w-[64ch] text-[15px] leading-[1.55] md:mt-4.5 md:text-[18px]">
          {{ page.lead }}
        </p>

        <div
          class="border-rule text-muted mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 font-mono text-[11.5px] md:mt-6 md:pt-4.5 md:text-xs"
        >
          <a
            v-for="(s, si) in ABOUT_SOCIALS"
            :key="s.key"
            :href="s.url"
            :target="isExternal(s.url) ? '_blank' : undefined"
            :rel="isExternal(s.url) ? 'noopener noreferrer' : undefined"
            :class="si === 0 ? 'border-rule text-ink border-b pb-[2px]' : 'hover:text-ink'"
          >
            {{ s.label }}
          </a>
          <a
            v-if="site?.footer.githubUrl"
            :href="site.footer.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-ink"
          >
            {{ site.footer.githubLabel }}
          </a>
        </div>
      </div>
    </header>

    <div class="wrap grid grid-cols-1 gap-10 py-7 md:py-13 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-16">
      <div class="hidden lg:block">
        <EntryToc
          :links="tocLinks"
          :active-id
          :heading="site?.entry.tocHeading ?? 'On this page'"
          accent-css="var(--proj-noctu)"
          :extra-links="[{ label: site?.entry.backToIndexLabel ?? 'Back to Index', to: '/', emphasized: true }]"
        />
      </div>

      <div ref="qaContainer" class="prose prose--qa min-w-0" :style="{ '--entry-accent': 'var(--proj-noctu)' }">
        <ContentRenderer :value="page" />
      </div>
    </div>
  </article>
</template>
