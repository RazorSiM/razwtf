<script lang="ts" setup>
import { DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, VisuallyHidden } from 'reka-ui'

import { EMAIL_URL, pickSocials } from '~/utils/constants'

const { data: site } = await useAsyncData('site-header', () => queryCollection('site').first())
const { data: catalogue } = await useCatalogue()
const { setTheme } = useTheme()
const route = useRoute()

const activeEntryCategory = computed(() => {
  const entry = (catalogue.value ?? []).find((e) => e.path === route.path)
  return entry?.category
})

const emailSocial = pickSocials('email')[0]!
const mobileMenuOpen = ref(false)

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false
  },
)

function isNavActive(item: { to: string; category?: string }) {
  const cat = typeof route.query.cat === 'string' ? route.query.cat : undefined
  if (item.category) {
    if (route.path === '/' && cat === item.category) return true
    if (activeEntryCategory.value === item.category) return true
    return false
  }
  if (item.to === '/') {
    return route.path === '/' && !cat
  }
  return route.path.startsWith(item.to)
}
</script>

<template>
  <header class="border-rule bg-ground sticky top-0 z-40 border-b">
    <div class="wrap flex h-14 items-center justify-between md:h-16">
      <NuxtLink to="/" class="font-display text-ink text-[19px] font-semibold tracking-[-0.01em] md:text-[21px]">
        {{ site?.brand ?? 'raz.wtf' }}
      </NuxtLink>

      <nav class="hidden items-center gap-7 text-[13px] md:flex" aria-label="Primary">
        <NuxtLink
          v-for="item in site?.nav ?? []"
          :key="item.to"
          :to="item.to"
          :class="isNavActive(item) ? 'text-ink font-medium' : 'text-muted hover:text-ink'"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="flex items-center gap-3.5 md:gap-5">
        <div
          class="border-rule inline-flex items-center rounded-full border p-[2px] font-mono text-[10.5px] md:p-[3px] md:text-[11px]"
          role="group"
          aria-label="Color theme"
        >
          <button
            type="button"
            class="theme-btn theme-btn--light text-muted hover:text-ink cursor-pointer rounded-full px-2 py-[3px] md:px-2.5 md:py-1"
            @click="setTheme('light')"
          >
            {{ site?.themeToggle.light ?? 'Light' }}
          </button>
          <button
            type="button"
            class="theme-btn theme-btn--dark text-muted hover:text-ink cursor-pointer rounded-full px-2 py-[3px] md:px-2.5 md:py-1"
            @click="setTheme('dark')"
          >
            {{ site?.themeToggle.dark ?? 'Dark' }}
          </button>
        </div>

        <a :href="EMAIL_URL" class="text-muted hover:text-ink hidden text-[13px] md:inline-block">
          {{ emailSocial.label }}
        </a>

        <button
          type="button"
          class="text-muted hover:text-ink cursor-pointer font-mono text-[11px] md:hidden"
          aria-label="Open navigation menu"
          @click="mobileMenuOpen = true"
        >
          Menu
        </button>
      </div>
    </div>

    <ClientOnly>
      <DialogRoot v-model:open="mobileMenuOpen">
        <DialogPortal>
          <DialogOverlay class="bg-ground/90 fixed inset-0 z-50 backdrop-blur-xs" />
          <DialogContent class="border-rule bg-surface fixed inset-x-0 top-0 z-51 border-b p-5 outline-none">
            <VisuallyHidden>
              <DialogTitle>Navigation</DialogTitle>
            </VisuallyHidden>
            <div class="border-rule flex items-center justify-between border-b pb-4">
              <NuxtLink to="/" class="font-display text-ink text-[19px] font-semibold">
                {{ site?.brand ?? 'raz.wtf' }}
              </NuxtLink>
              <button
                type="button"
                class="text-muted hover:text-ink cursor-pointer font-mono text-xs"
                @click="mobileMenuOpen = false"
              >
                Close
              </button>
            </div>
            <nav class="mt-4 flex flex-col gap-3 font-mono text-sm" aria-label="Mobile navigation">
              <NuxtLink
                v-for="item in site?.nav ?? []"
                :key="item.to"
                :to="item.to"
                class="border-rule border-b py-2"
                :class="isNavActive(item) ? 'text-ink font-medium' : 'text-muted'"
              >
                {{ item.label }}
              </NuxtLink>
              <NuxtLink to="/archive" class="border-rule text-muted border-b py-2">
                {{ site?.archive.title ?? 'Archive' }}
              </NuxtLink>
              <a :href="EMAIL_URL" class="text-muted py-2">
                {{ emailSocial.label }}
              </a>
            </nav>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    </ClientOnly>
  </header>
</template>

<style scoped>
:global(:root[data-theme='light']) .theme-btn--light,
:global(:root[data-theme='dark']) .theme-btn--dark,
:global(:root:not([data-theme])) .theme-btn--dark {
  background-color: rgb(var(--ink));
  color: rgb(var(--ground));
  font-weight: 500;
}
</style>
