<script lang="ts" setup>
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const { data: site } = await useAsyncData('site-chrome-error', () => queryCollection('site').first())
const copy = computed(() => site.value?.error)

const code = computed(() => props.error?.statusCode ?? 500)
const isNotFound = computed(() => code.value === 404)
const heading = computed(() => (isNotFound.value ? copy.value?.notFoundHeading : copy.value?.genericHeading))
const detail = computed(() =>
  isNotFound.value ? copy.value?.notFoundDetail : props.error?.statusMessage || copy.value?.genericDetail,
)

useSeoMeta({
  title: () => `${code.value} · raz.wtf`,
  robots: 'noindex',
})

function goHome() {
  clearError({ redirect: '/' })
}

function goArchive() {
  clearError({ redirect: '/archive' })
}
</script>

<template>
  <main class="bg-ground text-ink grid min-h-screen place-items-center px-[var(--pad-x)] py-16">
    <div class="w-full max-w-[42rem] text-center">
      <button
        type="button"
        class="font-display text-ink mb-10 cursor-pointer text-[21px] font-semibold tracking-[-0.01em]"
        @click="goHome"
      >
        {{ site?.brand ?? 'raz.wtf' }}
      </button>

      <p class="text-faint mb-4 font-mono text-xs">{{ copy?.kicker }} · {{ code }}</p>

      <p class="font-display text-ink text-[clamp(4.5rem,20vw,10rem)] leading-[0.9] font-medium">
        {{ code }}
      </p>

      <h1 class="font-display text-ink mt-4 text-[32px] font-medium tracking-[-0.015em] md:text-[40px]">
        {{ heading }}
      </h1>

      <p class="text-muted mx-auto mt-4 max-w-[42ch] text-[16px] leading-[1.6]">
        {{ detail }}
      </p>

      <div class="mt-9 flex flex-wrap items-center justify-center gap-6 font-mono text-xs">
        <button type="button" class="bg-ink text-ground cursor-pointer px-4 py-2.5 font-medium" @click="goHome">
          {{ copy?.homeCta }}
        </button>
        <button type="button" class="border-ink text-ink cursor-pointer border-b pb-[2px]" @click="goArchive">
          {{ copy?.archiveCta }}
        </button>
      </div>
    </div>
  </main>
</template>
