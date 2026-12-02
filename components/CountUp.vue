<script setup lang="ts">
// Animated figure. Counts up when the slide is entered and re-tweens when `to` changes.
import { onBeforeUnmount, ref, watch } from 'vue'
import { onSlideEnter, useSlideContext } from '@slidev/client'

const props = withDefaults(defineProps<{
  to: number
  from?: number
  decimals?: number
  prefix?: string
  suffix?: string
  duration?: number
  delay?: number
  sep?: boolean
}>(), { from: 0, decimals: 0, prefix: '', suffix: '', duration: 1.4, delay: 0, sep: true })

const { $renderContext } = useSlideContext()
const still = !['slide', 'presenter'].includes($renderContext.value as string)
const value = ref(still ? props.to : props.from)
let raf = 0
let timer: any

function tween(a: number, b: number, delay = 0) {
  cancelAnimationFrame(raf); clearTimeout(timer)
  if (still) { value.value = b; return }
  timer = setTimeout(() => {
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / (props.duration * 1000))
      value.value = a + (b - a) * (1 - (1 - k) ** 4)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
  }, delay * 1000)
}

if (!still) onSlideEnter(() => { value.value = props.from; tween(props.from, props.to, props.delay) })
watch(() => props.to, (b) => tween(value.value, b))
onBeforeUnmount(() => { cancelAnimationFrame(raf); clearTimeout(timer) })

const fmt = (v: number) => {
  const s = v.toFixed(props.decimals)
  return props.sep ? Number(s).toLocaleString('en-US', { minimumFractionDigits: props.decimals, maximumFractionDigits: props.decimals }) : s
}
</script>

<template>
  <span class="num countup">{{ prefix }}{{ fmt(value) }}{{ suffix }}</span>
</template>
