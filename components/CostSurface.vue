<script setup lang="ts">
// Schematic wireframe surface: cost of writing code over time and task size. The plateau collapses.
import { ref } from 'vue'
import { BLUE, INK, RED, easeInOut, useStage } from '../composables/useStage'

const host = ref<HTMLElement>()
const L = ref({ time: { x: 0, y: 0 }, cost: { x: 0, y: 0 }, size: { x: 0, y: 0 }, then: { x: 0, y: 0 }, now: { x: 0, y: 0 } })
const NX = 56, NZ = 22, SX = 9, SZ = 4.6, HMAX = 3

function h(x: number, z: number, k: number) {
  const u = x / SX, v = z / SZ // 0..1
  const base = HMAX * (0.42 + 0.58 * v) * (1 + 0.05 * Math.sin(u * 22 + v * 7))
  const cliff = 1 / (1 + Math.exp(-(u - 0.62) * 18))
  return base * (1 - 0.86 * k * cliff)
}

useStage(host, {
  fov: 28,
  setup({ THREE, scene, camera }) {
    const segs = NZ * (NX - 1) + NX * (NZ - 1)
    const pos = new Float32Array(segs * 6)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const mesh = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.42 }))
    scene.add(mesh)

    const front = new Float32Array(NX * 3)
    const fgeo = new THREE.BufferGeometry()
    fgeo.setAttribute('position', new THREE.BufferAttribute(front, 3))
    scene.add(new THREE.Line(fgeo, new THREE.LineBasicMaterial({ color: RED })))

    const ax = new THREE.LineBasicMaterial({ color: INK })
    const line = (a: number[], b: number[], m = ax) => scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]), m))
    line([0, 0, SZ], [SX + 0.4, 0, SZ])
    // "now" marker plane
    const nowX = SX * 0.62
    const nm = new THREE.LineDashedMaterial({ color: BLUE, dashSize: 0.1, gapSize: 0.07 })
    const nl = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(nowX, 0, SZ), new THREE.Vector3(nowX, HMAX * 1.05, SZ), new THREE.Vector3(nowX, HMAX * 1.05, 0)]), nm)
    nl.computeLineDistances(); scene.add(nl)

    scene.position.set(-SX / 2, -1.2, -SZ / 2)
    camera.position.set(6.5, 6.2, 13.5)
    camera.lookAt(0.4, 0, 0)
    Object.assign(scene.userData, { geo, pos, fgeo, front })
  },
  frame({ THREE, scene, t, project }) {
    const u = scene.userData
    const k = easeInOut((t - 0.6) / 2.6)
    let o = 0
    const P = (x: number, z: number) => { u.pos[o++] = x; u.pos[o++] = h(x, z, k); u.pos[o++] = z }
    for (let j = 0; j < NZ; j++) {
      const z = (j / (NZ - 1)) * SZ
      for (let i = 0; i < NX - 1; i++) { P((i / (NX - 1)) * SX, z); P(((i + 1) / (NX - 1)) * SX, z) }
    }
    for (let i = 0; i < NX; i++) {
      const x = (i / (NX - 1)) * SX
      for (let j = 0; j < NZ - 1; j++) { P(x, (j / (NZ - 1)) * SZ); P(x, ((j + 1) / (NZ - 1)) * SZ) }
    }
    u.geo.attributes.position.needsUpdate = true
    for (let i = 0; i < NX; i++) { const x = (i / (NX - 1)) * SX; u.front[i * 3] = x; u.front[i * 3 + 1] = h(x, SZ, k); u.front[i * 3 + 2] = SZ }
    u.fgeo.attributes.position.needsUpdate = true

    const w = (x: number, y: number, z: number) => project(new THREE.Vector3(x, y, z).add(scene.position))
    L.value = {
      time: w(SX * 0.78, 0, SZ), cost: w(SX * 0.12, h(SX * 0.12, SZ, k) + 0.25, SZ), size: w(0, 0, -0.4),
      then: w(SX * 0.25, h(SX * 0.25, SZ, k), SZ), now: w(SX * 0.86, h(SX * 0.86, SZ, k), SZ),
    }
  },
})
</script>

<template>
  <div ref="host" class="stage">
    <div class="ax" :style="{ left: `${L.time.x}px`, top: `${L.time.y + 18}px` }">time →</div>
    <div class="ax up" :style="{ left: `${L.cost.x}px`, top: `${L.cost.y - 8}px` }">cost to write a change</div>
  </div>
</template>

<style scoped>
.ax { position: absolute; font-family: var(--mono); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-2); white-space: nowrap; transform: translateY(-50%); }
.ax.up { transform: translate(-30%, -100%); color: var(--red); }
</style>
