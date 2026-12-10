<script lang="ts" setup>
definePageMeta({
  layout: 'default',
})

const route = useRoute()

const { data: page } = await useAsyncData(`page-${route.path}`, () => queryCollection('pages').path(route.path).first())

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}
</script>

<template>
  <article v-if="page" class="wrap py-12">
    <h1 v-if="page.title" class="font-display text-ink mb-6 text-[40px] font-medium tracking-[-0.02em]">
      {{ page.title }}
    </h1>
    <div class="prose">
      <ContentRenderer :value="page" />
    </div>
  </article>
</template>
