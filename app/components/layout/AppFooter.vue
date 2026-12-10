<script lang="ts" setup>
const { data: site } = await useAsyncData('site-footer', () => queryCollection('site').first())
</script>

<template>
  <footer class="border-rule border-t">
    <div
      class="wrap text-muted flex flex-col gap-1.5 py-5 font-mono text-[11px] sm:flex-row sm:items-center sm:justify-between sm:py-6 sm:text-xs"
    >
      <span>{{ site?.footer.left }}</span>
      <div class="text-faint sm:text-muted flex items-center gap-2">
        <a :href="site?.footer.githubUrl" target="_blank" rel="noopener noreferrer" class="hover:text-ink">
          {{ site?.footer.githubLabel }}
        </a>
        <span aria-hidden="true">·</span>
        <a href="/rss.xml" class="hover:text-ink">{{ site?.footer.rssLabel }}</a>
      </div>
    </div>
  </footer>
</template>
