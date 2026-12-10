<script lang="ts" setup>
type CalloutType = 'note' | 'tip' | 'warning' | 'info'

interface Props {
  type?: CalloutType
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'note',
})

const ACCENT: Record<CalloutType, string> = {
  note: 'var(--proj-libris)',
  tip: 'var(--proj-retroguardia)',
  warning: 'var(--proj-noctu)',
  info: 'var(--proj-retroguardia)',
}

const TITLE: Record<CalloutType, string> = {
  note: 'Note',
  tip: 'Tip',
  warning: 'Heads up',
  info: 'Info',
}

const accentVar = computed(() => ACCENT[props.type])
const resolvedTitle = computed(() => props.title ?? TITLE[props.type])
</script>

<template>
  <div class="callout bg-surface border-l-2 px-5 py-4.5" role="note" :style="{ borderLeftColor: `rgb(${accentVar})` }">
    <div class="text-ink font-mono text-xs font-medium">
      {{ resolvedTitle }}
    </div>
    <div class="callout__body text-muted mt-2 text-[14.5px] leading-[1.6]">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.callout {
  margin-block: 1.75rem 2rem;
}

.callout__body :deep(p) {
  margin: 0;
}

.callout__body :deep(p + p) {
  margin-top: 0.75rem;
}

.callout__body :deep(strong) {
  color: rgb(var(--ink));
  font-weight: 600;
}
</style>
