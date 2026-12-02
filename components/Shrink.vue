<script setup lang="ts">
// Before / after bar: development time shrinks to the remaining share.
import { ref } from 'vue'
import { onSlideEnter, useSlideContext } from '@slidev/client'

const props = withDefaults(defineProps<{ to: number, color?: string }>(), { color: 'var(--violet)' })
const { $renderContext } = useSlideContext()
const still = !['slide', 'presenter'].includes($renderContext.value as string)
const go = ref(still)
if (!still) onSlideEnter(() => { go.value = false; setTimeout(() => (go.value = true), 500) })
</script>

<template>
  <div class="sh" :style="{ '--c': color }">
    <div class="row"><span class="k">before</span><div class="track"><div class="bar ghost" style="width: 100%" /></div></div>
    <div class="row"><span class="k">equipped</span><div class="track"><div class="bar" :style="{ width: go ? `${to}%` : '100%' }" /></div></div>
  </div>
</template>

<style scoped>
.sh { display: flex; flex-direction: column; gap: 14px; }
.row { display: grid; grid-template-columns: 110px 1fr; align-items: center; gap: 20px; }
.k { font-family: var(--mono); font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); text-align: right; }
.track { height: 34px; position: relative; }
.bar { position: absolute; inset: 0 auto 0 0; background: var(--c); transition: width 1.6s cubic-bezier(.6,0,.2,1); }
.bar.ghost { background: #d9dbe1; }
</style>
