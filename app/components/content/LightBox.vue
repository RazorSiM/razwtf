<script lang="ts" setup>
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  VisuallyHidden,
} from 'reka-ui'

const { state, closeLightbox, nextImage, prevImage } = injectLightbox()

const current = computed(() => state.items[state.index])
const total = computed(() => state.items.length)
const hasMultiple = computed(() => total.value > 1)

onKeyStroke('ArrowLeft', (e) => {
  if (state.open && hasMultiple.value) {
    e.preventDefault()
    prevImage()
  }
})
onKeyStroke('ArrowRight', (e) => {
  if (state.open && hasMultiple.value) {
    e.preventDefault()
    nextImage()
  }
})

function onOpenChange(value: boolean) {
  if (!value) closeLightbox()
}
</script>

<template>
  <DialogRoot :open="state.open" @update:open="onOpenChange">
    <DialogPortal>
      <DialogOverlay class="bg-ground/95 fixed inset-0 z-200" />
      <DialogContent
        class="fixed inset-0 z-201 grid place-items-center p-4 outline-none md:p-10"
        @click.self="closeLightbox"
      >
        <VisuallyHidden>
          <DialogTitle>Image viewer</DialogTitle>
          <DialogDescription>Full-size project image with previous and next navigation.</DialogDescription>
        </VisuallyHidden>

        <div v-if="current" class="relative flex w-full max-w-[1120px] flex-col items-center gap-3">
          <div class="flex w-full items-center justify-between font-mono text-xs">
            <span class="text-muted truncate pr-4">{{ current.caption || current.alt }}</span>
            <div class="flex items-center gap-4">
              <span v-if="hasMultiple" class="text-faint tabular-nums">{{ state.index + 1 }} / {{ total }}</span>
              <DialogClose
                class="border-rule bg-surface text-ink hover:border-ink cursor-pointer border px-2.5 py-1 font-mono text-xs"
                aria-label="Close viewer"
              >
                Close
              </DialogClose>
            </div>
          </div>

          <div class="relative flex w-full items-center justify-center">
            <button
              v-if="hasMultiple"
              type="button"
              class="border-rule bg-surface/90 text-ink hover:border-ink absolute left-2 z-10 cursor-pointer border px-3 py-1.5 font-mono text-xs"
              aria-label="Previous image"
              @click="prevImage"
            >
              Prev
            </button>

            <img
              class="border-rule bg-surface h-auto max-h-[80vh] w-auto max-w-full border"
              :src="current.src"
              :alt="current.alt ?? ''"
            />

            <button
              v-if="hasMultiple"
              type="button"
              class="border-rule bg-surface/90 text-ink hover:border-ink absolute right-2 z-10 cursor-pointer border px-3 py-1.5 font-mono text-xs"
              aria-label="Next image"
              @click="nextImage"
            >
              Next
            </button>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
