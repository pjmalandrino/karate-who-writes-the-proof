<script setup lang="ts">
// Schematic cost inversion: writing code gets cheap, verification becomes the scarce resource.
import { computed, ref } from 'vue'
import { onSlideEnter, useSlideContext } from '@slidev/client'

const { $clicks, $renderContext } = useSlideContext()
const still = !['slide', 'presenter'].includes($renderContext.value as string)
const go = ref(still)
if (!still) onSlideEnter(() => { go.value = false; setTimeout(() => (go.value = true), 150) })
const right = computed(() => still || $clicks.value >= 1)

const W = 1000, H = 300, X0 = 20, XW = 960, Y0 = 260, YH = 230, N = 80
const xs = Array.from({ length: N + 1 }, (_, i) => i / N)
const write = (u: number) => 0.92 - 0.8 / (1 + Math.exp(-(u - 0.5) * 9))
const verify = (u: number) => 0.14 + 0.72 / (1 + Math.exp(-(u - 0.5) * 9))
const px = (u: number) => X0 + u * XW
const py = (v: number) => Y0 - v * YH
const path = (f: (u: number) => number, a = 0, b = 1) => xs.filter(u => u >= a && u <= b).map((u, i) => `${i ? 'L' : 'M'}${px(u).toFixed(1)},${py(f(u)).toFixed(1)}`).join(' ')
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${H}`" class="inv" :class="{ go, right }">
    <line :x1="X0" :y1="Y0" :x2="X0 + XW" :y2="Y0" class="axis" />
    <line :x1="px(0.5)" :y1="14" :x2="px(0.5)" :y2="Y0" class="now" />
    <text :x="px(0.5)" :y="Y0 + 24" text-anchor="middle" class="tk">now</text>
    <text :x="X0" :y="Y0 + 24" class="tk">when code was expensive</text>
    <text :x="X0 + XW" :y="Y0 + 24" text-anchor="end" class="tk">now that code is cheap</text>

    <path :d="path(write)" class="ln w" pathLength="1" />
    <path :d="path(verify)" class="ln v" pathLength="1" />
    <circle :cx="px(0.5)" :cy="py(write(0.5))" r="9" class="x" />

    <text :x="px(0.04)" :y="py(write(0.04)) - 16" class="lab tint-blue">cost of writing code</text>
    <text :x="px(0.04)" :y="py(verify(0.04)) - 16" class="lab tint-green">weight of verification</text>

    <g class="zone l">
      <text :x="px(0.25)" :y="py(0.5) + 6" text-anchor="middle" class="z">QA was the first thing cut</text>
    </g>
    <g class="zone r">
      <text :x="px(0.75)" :y="py(0.5) + 6" text-anchor="middle" class="z g">verification is the scarce resource</text>
    </g>
  </svg>
</template>

<style scoped>
.inv { width: 100%; height: auto; overflow: visible; }
.axis { stroke: var(--ink); stroke-width: 1.3; }
.now { stroke: var(--ink-3); stroke-dasharray: 4 5; }
.tk { font-family: var(--mono); font-size: 11.5px; letter-spacing: .12em; text-transform: uppercase; fill: var(--ink-3); }
.ln { fill: none; stroke-width: 3.2; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 2s cubic-bezier(.4,0,.2,1); }
.w { stroke: var(--blue); }
.v { stroke: var(--green); transition-delay: .3s; }
.go .ln { stroke-dashoffset: 0; }
.x { fill: var(--paper); stroke: var(--ink); stroke-width: 2; opacity: 0; transition: opacity .4s 1.6s; }
.go .x { opacity: 1; }
.lab { font-family: var(--mono); font-size: 12.5px; letter-spacing: .06em; }
.tint-blue { fill: var(--blue); } .tint-green { fill: var(--green); }
.z { font-family: var(--serif); font-style: italic; font-size: 26px; fill: var(--ink-2); paint-order: stroke; stroke: var(--paper); stroke-width: 10px; }
.z.g { fill: var(--green); }
.zone { transition: opacity .6s; }
.zone.l { opacity: 0; transition-delay: 1.4s; }
.go .zone.l { opacity: 1; }
.zone.r { opacity: 0; }
.right .zone.r { opacity: 1; }
</style>
