<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $page, $frontmatter } = useSlideContext()
const fm = (): any => ($frontmatter as any)?.value ?? $frontmatter
const bare = computed(() => $page.value === 1 || fm()?.bare === true)
</script>

<template>
  <div v-if="!bare" class="folio" aria-hidden="true">{{ String($page).padStart(2, '0') }}</div>
</template>

<style scoped>
.folio {
  position: absolute; right: 48px; bottom: 32px; z-index: 20; pointer-events: none;
  font-family: var(--mono); font-size: 11px; letter-spacing: .08em; color: var(--ink-3);
}
</style>
