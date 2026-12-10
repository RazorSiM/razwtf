<script lang="ts" setup>
definePageMeta({ layout: 'default' })

const [{ data: intro }, { data: site }, { data: catalogue }] = await Promise.all([
  useAsyncData('blog-index', () => queryCollection('blogIndex').first()),
  useAsyncData('site-blog-index', () => queryCollection('site').first()),
  useCatalogue(),
])

const postEntries = computed(() => (catalogue.value ?? []).filter((e) => e.kind === 'post'))

useSeoMeta({
  title: () => `${intro.value?.heading ?? 'Notes'} · raz.wtf`,
  description: () => intro.value?.lead ?? '',
})
</script>

<template>
  <div>
    <section class="border-rule border-b pt-9 pb-8 md:pt-11" aria-label="Notes header">
      <div class="wrap">
        <div class="text-muted font-mono text-xs">
          <NuxtLink to="/" class="border-rule text-ink border-b pb-[2px]">
            {{ site?.entry.indexLabel ?? 'Index' }}
          </NuxtLink>
          <span class="text-faint mx-2">/</span>
          <span>{{ intro?.heading ?? 'Notes' }}</span>
        </div>

        <h1 class="font-display text-ink mt-4 text-[38px] leading-[1.06] font-medium tracking-[-0.02em] md:text-[52px]">
          {{ intro?.heading ?? 'Notes' }}
        </h1>
        <p v-if="intro?.lead" class="text-muted mt-3 max-w-[60ch] text-[15px] leading-[1.6] md:text-[16px]">
          {{ intro.lead }}
        </p>
      </div>
    </section>

    <section class="wrap py-8 md:py-12" aria-label="Notes list">
      <div v-if="postEntries.length" class="border-rule border-t">
        <ArchiveRow v-for="entry in postEntries" :key="entry.path" :entry date-format="monthYear" />
      </div>
      <p v-else class="text-muted font-mono text-sm">
        {{ intro?.emptyState ?? 'No notes published yet.' }}
      </p>
    </section>
  </div>
</template>
