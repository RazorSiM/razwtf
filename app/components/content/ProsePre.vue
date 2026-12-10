<script lang="ts" setup>
const props = defineProps({
  code: {
    type: String,
    default: '',
  },
  language: {
    type: String,
    default: null,
  },
  filename: {
    type: String,
    default: null,
  },
  highlights: {
    type: Array as () => number[],
    default: () => [],
  },
  meta: {
    type: String,
    default: null,
  },
  class: {
    type: String,
    default: null,
  },
})

const showLang = computed(() => !!props.language && props.language !== 'text')
const showBar = computed(() => !!props.filename || showLang.value)
</script>

<template>
  <figure v-if="showBar" class="codeblock overflow-hidden">
    <figcaption class="codeblock__bar flex items-center justify-between gap-4 px-4 py-2.5 font-mono text-[11.5px]">
      <span v-if="filename">{{ filename }}</span>
      <span v-if="showLang" class="uppercase">{{ language }}</span>
    </figcaption>
    <pre :class="$props.class"><slot /></pre>
  </figure>
  <pre v-else :class="$props.class"><slot /></pre>
</template>

<style scoped>
.codeblock {
  margin-block: 1.75rem 2.1rem;
  background: rgb(var(--code-bg));
  border: 1px solid rgb(var(--code-hair));
}

.codeblock__bar {
  margin: 0;
  text-align: left;
  background: rgb(var(--code-bar));
  border-bottom: 1px solid rgb(var(--code-hair));
  color: rgb(var(--code-muted));
}

.codeblock pre {
  margin: 0;
  background: none;
  border: 0;
}
</style>
