<script setup lang="ts">
// Schematic queue: the same stream of changes meets either one human gate or N parallel acceptance lanes.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useIsSlideActive, useSlideContext } from '@slidev/client'

const props = withDefaults(defineProps<{ mode: 'human' | 'lanes', lanes?: number }>(), { lanes: 8 })
const { $renderContext, $scale } = useSlideContext()
const still = !['slide', 'presenter'].includes($renderContext.value as string)
const active = useIsSlideActive()

const cv = ref<HTMLCanvasElement>()
const counts = ref({ ok: 0, bad: 0 })
const W = 500, H = 270, GX = 330, CY = H / 2, LAMBDA = 5.5, MU = 1.1, CAP = 22

type P = { x: number, y: number, tx: number, ty: number, s: 'go' | 'q' | 'serve' | 'by' | 'out', c: string, lane?: number, t0?: number }
let ps: P[] = []
let queue: P[] = []
let laneBusy: number[] = []
let spawnAcc = 0, serveAcc = 0, clock = 0
const INK = '#13151a', RED = '#d63d24', GREEN = '#0b8a62', GREY = '#a9adb5'

function reset() {
  ps = []; queue = []; laneBusy = Array(props.lanes).fill(0); spawnAcc = 0; serveAcc = 0; clock = 0
  counts.value = { ok: 0, bad: 0 }
}
const laneY = (i: number) => 40 + i * ((H - 80) / (props.lanes - 1))

function step(dt: number) {
  clock += dt
  spawnAcc += dt
  while (spawnAcc > 1 / LAMBDA) {
    spawnAcc -= 1 / LAMBDA
    const p: P = { x: -10, y: CY + (Math.random() - 0.5) * 70, tx: 0, ty: 0, s: 'go', c: GREY }
    if (props.mode === 'human') {
      if (queue.length >= CAP) { p.s = 'by'; p.c = RED }
      else { p.s = 'q'; queue.push(p) }
    }
    else {
      let best = 0
      for (let i = 1; i < props.lanes; i++) if (laneBusy[i] < laneBusy[best]) best = i
      p.lane = best; laneBusy[best]++; p.s = 'go'
    }
    ps.push(p)
  }

  if (props.mode === 'human') {
    serveAcc += dt
    if (serveAcc > 1 / MU && queue.length && queue[0].x > GX - 40) {
      serveAcc = 0
      const p = queue.shift()!; p.s = 'serve'; p.c = INK
    }
    queue.forEach((p, i) => {
      const col = i % 11, row = Math.floor(i / 11)
      p.tx = GX - 22 - col * 14 - row * 7; p.ty = CY + (row % 2 ? 1 : -1) * Math.ceil(row / 2) * 13
      if (row === 0) p.ty = CY
    })
  }

  for (const p of ps) {
    if (p.s === 'q') { p.x += (p.tx - p.x) * Math.min(1, dt * 5); p.y += (p.ty - p.y) * Math.min(1, dt * 5) }
    else if (p.s === 'serve') { p.x += 90 * dt; p.y += (CY - p.y) * Math.min(1, dt * 8); if (p.x > GX + 12) { p.s = 'out'; counts.value.ok++ } }
    else if (p.s === 'by') {
      p.x += 150 * dt
      const k = Math.max(0, 1 - Math.abs(p.x - GX) / 140)
      p.y += ((CY - 95 * Math.sin(k * Math.PI / 2)) - p.y) * Math.min(1, dt * 6)
      if (p.x > GX + 10 && !p.t0) { p.t0 = 1; counts.value.bad++ }
    }
    else if (p.s === 'go') {
      if (p.t0) {
        p.x = GX - 8
        if (clock - p.t0 > 1 / MU) { p.s = 'out'; p.c = GREEN; p.x = GX + 10; laneBusy[p.lane!]--; counts.value.ok++ }
      }
      else {
        p.x += 150 * dt; p.y += (laneY(p.lane!) - p.y) * Math.min(1, dt * 5)
        if (p.x >= GX - 8) { p.t0 = clock; p.x = GX - 8 }
      }
    }
    else if (p.s === 'out') { p.x += 150 * dt; p.y += (CY + (p.c === GREEN ? (laneY(p.lane!) - CY) * 0.5 : 0) - p.y) * Math.min(1, dt * 2) }
  }
  ps = ps.filter(p => p.x < W + 20)
}

function draw() {
  const c = cv.value; if (!c) return
  const g = c.getContext('2d')!
  const dpr = Math.min(3, (window.devicePixelRatio || 1) * Math.max(1, $scale.value || 1))
  if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr }
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, W, H)

  // gate
  g.strokeStyle = INK; g.lineWidth = 1.5
  if (props.mode === 'human') {
    g.beginPath(); g.moveTo(GX, 18); g.lineTo(GX, CY - 9); g.moveTo(GX, CY + 9); g.lineTo(GX, H - 18); g.stroke()
    g.fillStyle = INK; g.fillRect(GX - 3, CY - 11, 6, 3); g.fillRect(GX - 3, CY + 8, 6, 3)
  }
  else {
    g.beginPath(); g.moveTo(GX, 18); g.lineTo(GX, H - 18); g.stroke()
    for (let i = 0; i < props.lanes; i++) {
      const y = laneY(i)
      g.fillStyle = '#d6efe5'; g.fillRect(GX - 14, y - 7, 28, 14)
      g.strokeStyle = GREEN; g.lineWidth = 1.4; g.strokeRect(GX - 14, y - 7, 28, 14)
    }
  }
  for (const p of ps) {
    g.beginPath(); g.arc(p.x, p.y, 4.2, 0, Math.PI * 2); g.fillStyle = p.c; g.fill()
  }
}

let raf = 0, last = 0
function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now
  step(dt); draw(); raf = requestAnimationFrame(loop)
}
function play() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop) }

// start from a warmed-up state so the queue is already visible when the slide appears
function warm() { reset(); for (let i = 0; i < 540; i++) step(1 / 60); draw() }
onMounted(() => {
  warm()
  if (!still && active.value) play()
})
if (!still) watch(active, (a) => { if (a) { warm(); play() } else cancelAnimationFrame(raf) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <div class="qs">
    <canvas ref="cv" :style="{ width: `${W}px`, height: `${H}px` }" />
    <div class="cnt">
      <template v-if="mode === 'human'">
        <span><b class="num">{{ counts.ok }}</b> reviewed</span>
        <span class="tint-red"><b class="num">{{ counts.bad }}</b> merged unreviewed</span>
      </template>
      <template v-else>
        <span class="tint-green"><b class="num">{{ counts.ok }}</b> verified against the spec</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.qs { position: relative; }
canvas { display: block; }
.cnt { display: flex; gap: 22px; font-family: var(--mono); font-size: 12px; letter-spacing: .06em; color: var(--ink-2); margin-top: 4px; }
.cnt b { font-size: 26px; font-weight: 400; margin-right: 4px; }
</style>
