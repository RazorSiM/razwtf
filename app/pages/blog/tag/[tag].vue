<script lang="ts" setup>
import { slugifyTag } from '~/utils/tags'

definePageMeta({ layout: 'default' })

const route = useRoute()
const tagSlug = computed(() => String(route.params.tag ?? ''))

const [{ data: site }, { data: catalogue }] = await Promise.all([
  useAsyncData('site-blog-tag', () => queryCollection('site').first()),
  useCatalogue(),
])

const matchingEntries = computed(() =>
  (catalogue.value ?? []).filter((e) => e.kind === 'post' && e.tags.some((t) => slugifyTag(t) === tagSlug.value)),
)

if (!matchingEntries.value.length) {
  throw createError({ statusCode: 404, statusMessage: 'No notes with this tag', fatal: true })
}

const tagLabel = computed(() => {
  for (const e of matchingEntries.value) {
    const match = e.tags.find((t) => slugifyTag(t) === tagSlug.value)
    if (match) return match
  }
  return tagSlug.value
})

const otherTags = computed(() => {
  const seen = new Map<string, string>()
  for (const e of catalogue.value ?? []) {
    if (e.kind !== 'post') continue
    for (const t of e.tags) {
      const slug = slugifyTag(t)
      if (slug !== tagSlug.value && !seen.has(slug)) seen.set(slug, t)
    }
  }
  return [...seen.entries()].map(([slug, label]) => ({ slug, label }))
})

useSeoMeta({
  title: () => `#${tagLabel.value} · Notes · raz.wtf`,
  description: () => `Notes tagged "${tagLabel.value}".`,
})
</script>

<template>
  <div>
    <section class="border-rule border-b pt-9 pb-8 md:pt-11" aria-label="Tag header">
      <div class="wrap">
        <div class="text-muted font-mono text-xs">
          <NuxtLink to="/" class="border-rule text-ink border-b pb-[2px]">
            {{ site?.entry.indexLabel ?? 'Index' }}
          </NuxtLink>
          <span class="text-faint mx-2">/</span>
          <NuxtLink to="/blog" class="hover:text-ink">Notes</NuxtLink>
          <span class="text-faint mx-2">/</span>
          <span>#{{ tagLabel }}</span>
        </div>

        <h1 class="font-display text-ink mt-4 text-[38px] leading-[1.06] font-medium tracking-[-0.02em] md:text-[52px]">
          #{{ tagLabel }}
        </h1>
        <p class="text-muted mt-3 font-mono text-xs">
          {{ matchingEntries.length }} {{ matchingEntries.length === 1 ? 'note' : 'notes' }}
        </p>
      </div>
    </section>

    <section class="wrap py-8 md:py-12" aria-label="Tagged notes">
      <div class="border-rule border-t">
        <ArchiveRow v-for="entry in matchingEntries" :key="entry.path" :entry date-format="monthYear" />
      </div>

      <div v-if="otherTags.length" class="mt-8 flex flex-wrap items-center gap-2 font-mono text-xs">
        <span class="text-faint mr-2">Other tags:</span>
        <NuxtLink
          v-for="t in otherTags"
          :key="t.slug"
          :to="`/blog/tag/${t.slug}`"
          class="border-rule text-muted hover:text-ink border px-2.5 py-1"
        >
          {{ t.label }}
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
