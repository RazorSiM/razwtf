<script lang="ts" setup>
// Global editorial shell: header, main slot, minimal footer, and client-only lightbox.
</script>

<template>
  <div class="bg-ground text-ink flex min-h-[100svh] flex-col font-sans">
    <a
      href="#main"
      class="border-rule bg-surface text-ink absolute top-[-4rem] left-3 z-100 border px-3.5 py-2 font-mono text-xs focus:top-3"
    >
      Skip to content
    </a>

    <LayoutAppHeader />

    <main id="main" class="flex-1">
      <slot />
    </main>

    <LayoutAppFooter />

    <ClientOnly>
      <LightBox />
    </ClientOnly>
  </div>
</template>
