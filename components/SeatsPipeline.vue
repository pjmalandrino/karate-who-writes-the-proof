<script setup lang="ts">
// The four seats as 3D blocks on a plan, revealed one per click; work flows along the edges.
import { ref } from 'vue'
import { INK, ease, useStage } from '../composables/useStage'

interface Seat { id: string, name: string, sub: string, color: string, dark: string, x: number, z: number, at: number, ghost?: boolean, big?: boolean }
const seats: Seat[] = [
  { id: 'pm', name: 'PM', sub: 'human · discovery', color: '#ffffff', dark: '#13151a', x: -7.0, z: 0, at: 0, ghost: true },
  { id: 'product', name: 'Product', sub: 'PRD · stories · board', color: '#2a78d4', dark: '#1a559c', x: -3.7, z: 0, at: 1 },
  { id: 'eng', name: 'Engineering', sub: 'design · build · review', color: '#6a4bc4', dark: '#4a3192', x: 0, z: -2.2, at: 2 },
  { id: 'qa', name: 'QA', sub: 'acceptance · campaigns', color: '#0b8a62', dark: '#06614a', x: 0, z: 2.0, at: 3, big: true },
  { id: 'infra', name: 'Infra', sub: 'envs · CI · deploy', color: '#c4860c', dark: '#8e6007', x: 3.7, z: 0, at: 4 },
  { id: 'rel', name: 'Release', sub: '', color: '#ffffff', dark: '#13151a', x: 6.8, z: 0, at: 4, ghost: true },
]
const links: [string, string][] = [['pm', 'product'], ['product', 'eng'], ['product', 'qa'], ['eng', 'infra'], ['qa', 'infra'], ['infra', 'rel']]

const host = ref<HTMLElement>()
const tags = ref(seats.map(() => ({ x: 0, y: 0, o: 0 })))

useStage(host, {
  camera: 'ortho',
  orthoHeight: 6.4,
  setup({ THREE, scene, camera }) {
    const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
    const edges = new THREE.EdgesGeometry(unit)
    const nodes: Record<string, any> = {}
    seats.forEach((s) => {
      const w = s.big ? 2.3 : 1.9, d = s.big ? 1.7 : 1.4, hgt = s.ghost ? 0.5 : s.big ? 1.0 : 0.7
      let m: any
      if (s.ghost) {
        m = new THREE.Group()
        const l = new THREE.LineSegments(edges, new THREE.LineDashedMaterial({ color: INK, dashSize: 0.08, gapSize: 0.06 }))
        l.computeLineDistances(); m.add(l)
      }
      else {
        const f = (c: string) => new THREE.MeshBasicMaterial({ color: c, transparent: true })
        const light = new THREE.Color(s.color).lerp(new THREE.Color('#ffffff'), 0.16).getStyle()
        m = new THREE.Mesh(unit, [f(s.color), f(s.color), f(light), f(s.color), f(s.dark), f(s.dark)])
        m.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: INK })))
      }
      m.position.set(s.x, 0, s.z)
      m.userData = { w, d, hgt }
      m.scale.set(w, 0.001, d)
      scene.add(m)
      nodes[s.id] = m
    })

    // halo under QA
    const qa = seats.find(s => s.id === 'qa')!
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.82, 96), new THREE.MeshBasicMaterial({ color: qa.color, transparent: true, opacity: 0, side: THREE.DoubleSide }))
    halo.rotation.x = -Math.PI / 2; halo.position.set(qa.x, 0.01, qa.z)
    halo.scale.set(1.25, 0.9, 1)
    scene.add(halo)

    const byId = (id: string) => seats.find(s => s.id === id)!
    const flows = links.map(([a, b]) => {
      const A = byId(a), B = byId(b)
      const p0 = new THREE.Vector3(A.x, 0.02, A.z), p2 = new THREE.Vector3(B.x, 0.02, B.z)
      const mid = new THREE.Vector3((A.x + B.x) / 2, 0.02, A.z === B.z ? A.z : (A.z + B.z) / 2 + (B.z - A.z) * 0.45)
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2)
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)),
        new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0 }))
      scene.add(line)
      const dots = Array.from({ length: 5 }, () => {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshBasicMaterial({ color: B.ghost ? INK : B.color, transparent: true, opacity: 0 }))
        scene.add(d); return d
      })
      return { curve, line, dots, at: Math.max(A.at, B.at) }
    })


    camera.position.set(2.2, 9, 11)
    camera.lookAt(0, 0, 0.4)
    Object.assign(scene.userData, { nodes, flows, halo, shown: {} as Record<number, number> })
  },
  frame({ THREE, scene, t, clicks, still, project }) {
    const u = scene.userData
    // record the time each step was revealed, to animate it in
    for (let c = 0; c <= 4; c++) if (clicks >= c && u.shown[c] === undefined) u.shown[c] = t
    for (let c = 0; c <= 4; c++) if (clicks < c) delete u.shown[c]
    const k = (at: number) => still ? 1 : u.shown[at] === undefined ? 0 : ease((t - u.shown[at]) / 0.7)

    const v = new THREE.Vector3()
    seats.forEach((s, i) => {
      const m = u.nodes[s.id], kk = k(s.at)
      m.scale.y = Math.max(0.001, m.userData.hgt * kk)
      m.visible = kk > 0.001
      const p = project(v.set(s.x, 0, s.z + m.userData.d / 2 + 0.05))
      tags.value[i] = { x: p.x, y: p.y, o: kk }
    })
    u.flows.forEach((f: any) => {
      const kk = k(f.at)
      f.line.material.opacity = 0.55 * kk
      f.dots.forEach((d: any, j: number) => {
        const p = ((still ? 0.3 : t * 0.22) + j / f.dots.length) % 1
        f.curve.getPoint(p, d.position)
        d.position.y = 0.09
        d.material.opacity = kk
      })
    })
    const kq = k(3)
    u.halo.material.opacity = kq * (0.5 + 0.35 * Math.sin(t * 2.4))
  },
})
</script>

<template>
  <div ref="host" class="stage">
    <div v-for="(s, i) in seats" :key="s.id" class="seat" :class="{ ghost: s.ghost, big: s.big }"
         :style="{ left: `${tags[i].x}px`, top: `${tags[i].y}px`, opacity: tags[i].o, '--c': s.ghost ? 'var(--ink)' : s.color }">
      <div class="n">{{ s.name }}</div>
      <div v-if="s.sub" class="s">{{ s.sub }}</div>
    </div>
  </div>
</template>

<style scoped>
.seat { position: absolute; transform: translate(-50%, 8px); text-align: center; white-space: nowrap; }
.n { font-family: var(--serif); font-size: 26px; font-weight: 520; color: var(--c); line-height: 1; }
.big .n { font-size: 34px; }
.ghost .n { font-family: var(--mono); font-size: 13px; letter-spacing: .14em; text-transform: uppercase; font-weight: 500; }
.s { font-family: var(--mono); font-size: 10.5px; letter-spacing: .06em; color: var(--ink-2); margin-top: 5px; }
</style>
