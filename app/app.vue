<script lang="ts" setup>
provideLightbox()

const SITE_ORIGIN = 'https://raz.wtf'
const description =
  "I'm Simone (Raz), an Engineering Manager and Tech Lead from Italy. I build fast self-hosted tools in Vue, Rust and Kotlin, and design mechanical keycap sets in Blender."
const title = 'Raz · Simone Colabufalo'
const socialTitle = 'raz.wtf'
const image = `${SITE_ORIGIN}/socialShare.jpg`
const imageAlt = 'Raz Logo'
const twitterName = '@Razor_SiM'

const route = useRoute()
const canonical = computed(() => {
  const path = route.path.replace(/\/+$/, '') || '/'
  return path === '/' ? SITE_ORIGIN : `${SITE_ORIGIN}${path}`
})

useSeoMeta({
  title,
  description,
  twitterCard: 'summary_large_image',
  twitterSite: twitterName,
  twitterCreator: twitterName,
  twitterTitle: socialTitle,
  twitterDescription: description,
  twitterImage: image,
  twitterImageAlt: imageAlt,
  ogTitle: socialTitle,
  ogDescription: description,
  ogImage: image,
  ogImageAlt: imageAlt,
  ogSiteName: socialTitle,
  ogType: 'website',
  ogLocale: 'en_US',
  ogUrl: canonical,
})

useHead({
  htmlAttrs: {
    lang: 'en',
  },
  link: [
    { rel: 'canonical', href: canonical },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    { rel: 'manifest', href: '/site.webmanifest' },
    {
      rel: 'alternate',
      type: 'application/rss+xml',
      title: 'raz.wtf · Notes',
      href: '/rss.xml',
    },
  ],
})
</script>

<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
