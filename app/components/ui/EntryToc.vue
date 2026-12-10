<script setup lang="ts">
export interface TocItem {
  id: string
  text: string
}

export interface TocExtraLink {
  label: string
  to: string
  external?: boolean
  emphasized?: boolean
}

defineProps<{
  links: TocItem[]
  activeId?: string | null
  heading: string
  sectionsSuffix?: string
  expandLabel?: string
  collapseLabel?: string
  accentCss?: string
  extraLinks?: TocExtraLink[]
}>()

const mobileOpen = ref(false)
</script>

<template>
  <div v-if="links.length">
    <!-- Mobile collapsible drawer -->
    <div class="border-rule bg-surface border-b lg:hidden">
      <button
        type="button"
        class="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 font-mono text-[11.5px]"
        :aria-expanded="mobileOpen"
        @click="mobileOpen = !mobileOpen"
      >
        <span class="text-muted">{{ heading }} · {{ links.length }} {{ sectionsSuffix ?? 'sections' }}</span>
        <span class="text-ink">{{ mobileOpen ? (collapseLabel ?? '- Collapse') : (expandLabel ?? '+ Expand') }}</span>
      </button>
      <nav
        v-show="mobileOpen"
        class="border-rule border-t px-5 py-3 font-mono text-xs"
        :aria-label="`${heading} (mobile)`"
      >
        <ol class="flex list-none flex-col gap-2">
          <li v-for="link in links" :key="link.id">
            <a :href="`#${link.id}`" class="text-muted hover:text-ink block py-0.5" @click="mobileOpen = false">
              {{ link.text }}
            </a>
          </li>
        </ol>
      </nav>
    </div>

    <!-- Desktop sticky left rail -->
    <aside class="hidden font-mono text-xs lg:sticky lg:top-[88px] lg:block" :aria-label="heading">
      <div class="text-faint mb-3.5 text-[11px]">{{ heading }}</div>
      <nav :aria-label="`${heading} links`">
        <ol class="border-rule flex list-none flex-col gap-2.5 border-l">
          <li v-for="link in links" :key="link.id">
            <a
              :href="`#${link.id}`"
              class="block leading-[1.4]"
              :class="
                activeId === link.id
                  ? 'text-ink -ml-px border-l-2 pl-3 font-medium'
                  : 'text-muted hover:text-ink pl-3.5'
              "
              :style="activeId === link.id ? { borderLeftColor: `rgb(${accentCss ?? 'var(--ink)'})` } : undefined"
              :aria-current="activeId === link.id ? 'true' : undefined"
            >
              {{ link.text }}
            </a>
          </li>
        </ol>
      </nav>

      <div v-if="extraLinks?.length" class="border-rule mt-6 flex flex-col gap-2 border-t pt-4.5 text-[11.5px]">
        <template v-for="item in extraLinks" :key="item.to">
          <a
            v-if="item.external"
            :href="item.to"
            target="_blank"
            rel="noopener noreferrer"
            class="text-muted hover:text-ink"
          >
            {{ item.label }}
          </a>
          <NuxtLink v-else :to="item.to" :class="item.emphasized ? 'text-ink mt-1' : 'text-muted hover:text-ink'">
            {{ item.label }}
          </NuxtLink>
        </template>
      </div>
    </aside>
  </div>
</template>
