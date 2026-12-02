<script setup lang="ts">
// Lab balance: gains on the left pan, costs drop on the right pan at click 1 and tip the beam.
// Cube side ∝ sqrt(ratio) (face area = level vs before), weight = ratio.
import { ref } from 'vue'
import { INK, useStage } from '../composables/useStage'

interface Item { display: string, label: string, ratio: number }
const props = withDefaults(defineProps<{ gains?: Item[], costs?: Item[] }>(), {
  gains: () => [
    { display: '+66%', label: 'epics', ratio: 1.66 },
    { display: '+34%', label: 'throughput', ratio: 1.34 },
  ],
  costs: () => [
    { display: '+243%', label: 'incidents', ratio: 3.43 },
    { display: '+54%', label: 'bugs', ratio: 1.54 },
    { display: '×5', label: 'review', ratio: 5 },
    { display: '+31%', label: 'unreviewed', ratio: 1.31 },
  ],
})

const host = ref<HTMLElement>()
const all = [...props.gains.map(g => ({ ...g, side: 'l' })), ...props.costs.map(c => ({ ...c, side: 'r' }))]
const tags = ref(all.map(() => ({ x: 0, y: 0, o: 0 })))
const trayTags = ref({ l: { x: 0, y: 0 }, r: { x: 0, y: 0 } })

const S = 0.8, L = 5.8, H = 5.0, HANG = 2.0, TW = 8.2

useStage(host, {
  fov: 28,
  setup({ THREE, scene, camera }) {
    const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
    const edges = new THREE.EdgesGeometry(unit)
    const lineMat = new THREE.LineBasicMaterial({ color: INK })
    const mk = (c: string, dark: string, light: string) => {
      const f = (x: string) => new THREE.MeshBasicMaterial({ color: x })
      const m = new THREE.Mesh(unit, [f(c), f(c), f(light), f(c), f(dark), f(dark)])
      m.add(new THREE.LineSegments(edges, lineMat))
      return m
    }
    const inkBox = (w: number, h: number, d: number) => {
      const m = mk('#e9e7e1', '#d6d3cb', '#f4f2ee'); m.scale.set(w, h, d); return m
    }

    // stand
    const base = inkBox(2.6, 0.25, 1.4); scene.add(base)
    const post = inkBox(0.22, H, 0.22); scene.add(post)
    const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12), new THREE.MeshBasicMaterial({ color: INK }))
    pivot.position.set(0, H, 0); scene.add(pivot)
    const beam = new THREE.Group(); beam.position.set(0, H, 0); scene.add(beam)
    const bar = inkBox(2 * L + 0.3, 0.16, 0.24); bar.position.set(0, -0.08, 0); beam.add(bar)

    // trays + hangers
    const trays: any = {}
    for (const side of ['l', 'r']) {
      const g = new THREE.Group()
      const t = inkBox(TW, 0.12, 1.7)
      g.add(t)
      scene.add(g)
      const hg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()])
      const hl = new THREE.LineSegments(hg, new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.7 }))
      scene.add(hl)
      trays[side] = { g, hg }
    }

    // cubes
    const cubes = all.map((it) => {
      const blue = it.side === 'l'
      const m = blue ? mk('#1f4fd1', '#14379a', '#7d97ea') : mk('#d63d24', '#9e2a17', '#ec8a76')
      const s = Math.sqrt(it.ratio) * S
      m.scale.set(s, s, s)
      scene.add(m)
      return { m, s, it }
    })
    // lay out along each tray
    for (const side of ['l', 'r']) {
      const cs = cubes.filter(c => c.it.side === side)
      const total = cs.reduce((a, c) => a + c.s, 0) + (cs.length - 1) * 0.7
      let x = -total / 2
      cs.forEach((c) => { (c as any).ox = x + c.s / 2; x += c.s + 0.7 })
    }

    camera.position.set(2.2, 7.2, 25)
    camera.lookAt(0, 3.0, 0)
    Object.assign(scene.userData, { beam, trays, cubes, theta: 0.12, vel: 0, clickAt: null as number | null })
  },
  frame({ THREE, scene, t, dt, clicks, still, project }) {
    const u = scene.userData
    if (clicks >= 1 && u.clickAt === null) u.clickAt = t
    if (clicks < 1) u.clickAt = null
    const since = still ? 99 : u.clickAt === null ? -1 : t - u.clickAt

    // weights that have landed
    let wl = 0, wr = 0
    const drops = u.cubes.map((c: any, i: number) => {
      if (c.it.side === 'l') { wl += c.it.ratio; return { k: 1, y: 0 } }
      const ri = i - props.gains.length
      const local = since - ri * 0.28
      if (local < 0) return { k: 0, y: 7 }
      const k = Math.min(1, local / 0.55)
      if (k >= 1) wr += c.it.ratio
      return { k: 1, y: 7 * (1 - k * k) }
    })

    const target = Math.max(-0.2, Math.min(0.2, (wl - wr) * 0.03))
    if (still) { u.theta = target; u.vel = 0 }
    else {
      u.vel += ((target - u.theta) * 26 - u.vel * 4.2) * dt
      u.theta += u.vel * dt
    }
    u.beam.rotation.z = u.theta

    const c = Math.cos(u.theta), s = Math.sin(u.theta)
    const ends = { l: new THREE.Vector3(-L * c, H - L * s, 0), r: new THREE.Vector3(L * c, H + L * s, 0) }
    for (const side of ['l', 'r'] as const) {
      const e = ends[side]
      const ty = e.y - HANG
      u.trays[side].g.position.set(e.x, ty, 0)
      const p = u.trays[side].hg.attributes.position
      p.setXYZ(0, e.x, e.y, 0); p.setXYZ(1, e.x - TW / 2 + 0.1, ty + 0.12, 0)
      p.setXYZ(2, e.x, e.y, 0); p.setXYZ(3, e.x + TW / 2 - 0.1, ty + 0.12, 0)
      p.needsUpdate = true
      const tp = project(new THREE.Vector3(e.x, ty - 0.2, 0.85))
      trayTags.value[side] = tp
    }

    const v = new THREE.Vector3()
    u.cubes.forEach((cb: any, i: number) => {
      const e = ends[cb.it.side as 'l' | 'r']
      const d = drops[i]
      cb.m.visible = d.k > 0
      cb.m.position.set(e.x + cb.ox, e.y - HANG + 0.12 + d.y, 0)
      const p = project(v.set(e.x + cb.ox, e.y - HANG, 0.85))
      tags.value[i] = { x: p.x, y: p.y, o: d.k > 0 && d.y < 0.05 ? 1 : 0 }
    })
  },
})
</script>

<template>
  <div ref="host" class="stage">
    <div v-for="(it, i) in all" :key="i" class="val" :style="{ left: `${tags[i].x}px`, top: `${tags[i].y}px`, opacity: tags[i].o, color: it.side === 'l' ? 'var(--blue)' : 'var(--red)' }">
      <span class="num">{{ it.display }}</span><span class="l">{{ it.label }}</span>
    </div>
    <div class="tray" :style="{ left: `${trayTags.l.x}px`, top: `${trayTags.l.y}px` }">gains</div>
    <div class="tray" :style="{ left: `${trayTags.r.x}px`, top: `${trayTags.r.y}px` }">costs</div>
  </div>
</template>

<style scoped>
.val { position: absolute; transform: translate(-50%, 10px); align-items: center; text-align: center; white-space: nowrap; transition: opacity .3s; display: flex; flex-direction: column; }
.val .num { font-size: 28px; line-height: 1; }
.val .l { font-family: var(--mono); font-size: 10.5px; letter-spacing: .06em; color: var(--ink-3); margin-top: 3px; order: 2; }
.tray { position: absolute; transform: translate(-50%, 78px); font-family: var(--mono); font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-2); }
</style>
