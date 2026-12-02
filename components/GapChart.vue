<script setup lang="ts">
// Schematic scissors chart: changes produced vs verification capacity. Not to scale.
import { ref } from 'vue'
import { onSlideEnter, useSlideContext } from '@slidev/client'

const { $renderContext } = useSlideContext()
const still = !['slide', 'presenter'].includes($renderContext.value as string)
const go = ref(still)
if (!still) onSlideEnter(() => { go.value = false; setTimeout(() => (go.value = true), 150) })

const W = 760, H = 330, X0 = 40, Y0 = 290, XW = 560, YH = 260
const N = 60
const xs = Array.from({ length: N + 1 }, (_, i) => i / N)
const prod = (u: number) => 0.12 + 0.86 * (Math.exp(3.1 * u) - 1) / (Math.exp(3.1) - 1)
const verif = (u: number) => 0.12 + 0.17 * u
const px = (u: number) => X0 + u * XW
const py = (v: number) => Y0 - v * YH
const path = (f: (u: number) => number) => xs.map((u, i) => `${i ? 'L' : 'M'}${px(u).toFixed(1)},${py(f(u)).toFixed(1)}`).join(' ')
const gap = `${path(prod)} ${xs.slice().reverse().map(u => `L${px(u).toFixed(1)},${py(verif(u)).toFixed(1)}`).join(' ')} Z`
const years = ['2023', '2024', '2025', '2026']
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${H}`" class="gap" :class="{ go }">
    <defs>
      <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="7" stroke="var(--red)" stroke-width="1.4" />
      </pattern>
    </defs>
    <!-- axes -->
    <line :x1="X0" :y1="Y0" :x2="X0 + XW + 10" :y2="Y0" class="axis" />
    <line :x1="X0" :y1="Y0" :x2="X0" :y2="Y0 - YH - 14" class="axis" />
    <g v-for="(y, i) in years" :key="y">
      <line :x1="px(i / 3)" :y1="Y0" :x2="px(i / 3)" :y2="Y0 + 5" class="axis" />
      <text :x="px(i / 3)" :y="Y0 + 22" class="tk" text-anchor="middle">{{ y }}</text>
    </g>
    <text :x="X0 - 6" :y="Y0 - YH - 22" class="tk">volume</text>

    <path :d="gap" fill="url(#hatch)" class="fill" />
    <path :d="path(verif)" class="ln verif" pathLength="1" />
    <path :d="path(prod)" class="ln prod" pathLength="1" />

    <text :x="px(1) + 6" :y="py(prod(1)) + 4" class="end tint-blue">changes produced</text>
    <text :x="px(1) + 6" :y="py(verif(1)) + 4" class="end">verification capacity</text>
    <text :x="px(0.8)" :y="py(0.37)" class="gaplab" text-anchor="middle">unverified</text>
  </svg>
</template>

<style scoped>
.gap { width: 100%; height: auto; overflow: visible; }
.axis { stroke: var(--ink); stroke-width: 1.3; }
.tk { font-family: var(--mono); font-size: 11px; fill: var(--ink-3); letter-spacing: .06em; }
.ln { fill: none; stroke-width: 3; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 1.8s cubic-bezier(.4,0,.2,1); }
.prod { stroke: var(--blue); transition-delay: .2s; }
.verif { stroke: var(--ink); stroke-dasharray: 1; }
.go .ln { stroke-dashoffset: 0; }
.fill { opacity: 0; transition: opacity .9s ease 1.7s; }
.go .fill { opacity: .55; }
.end { font-family: var(--mono); font-size: 12px; fill: var(--ink-2); letter-spacing: .04em; opacity: 0; transition: opacity .6s 1.6s; }
.end.tint-blue { fill: var(--blue); }
.go .end { opacity: 1; }
.gaplab { font-family: var(--serif); font-style: italic; font-size: 30px; fill: var(--red); opacity: 0; transition: opacity .8s 2.1s; paint-order: stroke; stroke: var(--paper); stroke-width: 8px; }
.go .gaplab { opacity: 1; }
</style>
