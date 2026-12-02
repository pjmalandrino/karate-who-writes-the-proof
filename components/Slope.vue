<script setup lang="ts">
// Two-point slope chart: one measure, two dates.
import { ref } from 'vue'
import { onSlideEnter, useSlideContext } from '@slidev/client'

const props = withDefaults(defineProps<{
  from: number, to: number, fromLabel: string, toLabel: string, fromYear: string, toYear: string, max: number, color?: string
}>(), { color: 'var(--red)' })

const { $renderContext } = useSlideContext()
const still = !['slide', 'presenter'].includes($renderContext.value as string)
const go = ref(still)
if (!still) onSlideEnter(() => { go.value = false; setTimeout(() => (go.value = true), 300) })

const W = 380, H = 230, X0 = 60, X1 = 320, Y0 = 190, YH = 160
const y = (v: number) => Y0 - (v / props.max) * YH
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${H}`" class="slope" :class="{ go }" :style="{ '--c': color }">
    <line :x1="X0" :y1="Y0" :x2="X1" :y2="Y0" class="base" />
    <line :x1="X0" :y1="Y0" :x2="X0" :y2="y(from)" class="stem" />
    <line :x1="X1" :y1="Y0" :x2="X1" :y2="y(to)" class="stem" />
    <line :x1="X0" :y1="y(from)" :x2="X1" :y2="y(to)" class="sl" pathLength="1" />
    <circle :cx="X0" :cy="y(from)" r="6" class="p0" />
    <circle :cx="X1" :cy="y(to)" r="6" class="p1" />
    <text :x="X0 - 14" :y="y(from) + 8" text-anchor="end" class="v0 num">{{ fromLabel }}</text>
    <text :x="X1 + 14" :y="y(to) + 8" class="v1 num">{{ toLabel }}</text>
    <text :x="X0" :y="Y0 + 24" text-anchor="middle" class="yr">{{ fromYear }}</text>
    <text :x="X1" :y="Y0 + 24" text-anchor="middle" class="yr">{{ toYear }}</text>
  </svg>
</template>

<style scoped>
.slope { width: 100%; height: auto; overflow: visible; }
.base { stroke: var(--ink); stroke-width: 1.3; }
.stem { stroke: var(--ink-3); stroke-dasharray: 3 4; }
.sl { stroke: var(--c); stroke-width: 3; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 1.3s cubic-bezier(.4,0,.2,1); }
.go .sl { stroke-dashoffset: 0; }
.p0 { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
.p1, .v1 { opacity: 0; transition: opacity .5s 1.2s; }
.go .p1, .go .v1 { opacity: 1; }
.p1 { fill: var(--c); }
.v0 { font-size: 30px; fill: var(--ink-3); }
.v1 { font-size: 30px; fill: var(--c); }
.yr { font-family: var(--mono); font-size: 11px; fill: var(--ink-3); letter-spacing: .08em; }
</style>
