<script lang="ts" setup>
definePageMeta({ layout: 'default' })

const [{ data: intro }, { data: site }, { data: catalogue }] = await Promise.all([
  useAsyncData('projects-index', () => queryCollection('projectsIndex').first()),
  useAsyncData('site-projects-index', () => queryCollection('site').first()),
  useCatalogue(),
])

const projectEntries = computed(() => (catalogue.value ?? []).filter((e) => e.kind === 'project'))

useSeoMeta({
  title: () => `${intro.value?.title ?? 'Work'} · raz.wtf`,
  description: () => intro.value?.description ?? '',
})
</script>

<template>
  <div>
    <section class="border-rule border-b pt-9 pb-8 md:pt-11" aria-label="Work header">
      <div class="wrap">
        <div class="text-muted font-mono text-xs">
          <NuxtLink to="/" class="border-rule text-ink border-b pb-[2px]">
            {{ site?.entry.indexLabel ?? 'Index' }}
          </NuxtLink>
          <span class="text-faint mx-2">/</span>
          <span>{{ intro?.title ?? 'Work' }}</span>
        </div>

        <h1 class="font-display text-ink mt-4 text-[38px] leading-[1.06] font-medium tracking-[-0.02em] md:text-[52px]">
          {{ intro?.heading ?? 'Work' }}
        </h1>

        <div v-if="intro" class="text-muted mt-3 max-w-[60ch] text-[15px] leading-[1.6] md:text-[16px]">
          <ContentRenderer :value="intro" />
        </div>
      </div>
    </section>

    <section class="wrap py-8 md:py-12" aria-label="Work list">
      <div class="border-rule border-t">
        <ArchiveRow v-for="entry in projectEntries" :key="entry.path" :entry date-format="monthYear" />
      </div>
    </section>
  </div>
</template>
