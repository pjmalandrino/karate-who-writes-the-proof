<script setup lang="ts">
// Isometric 3D bars: each metric's 2025 value is the 1x ghost, the 2026 bar grows to its multiple.
import { ref } from 'vue'
import { GREY, INK, ease, useStage } from '../composables/useStage'

interface Item { label: string, from: string, to: string, ratio: number }
const props = withDefaults(defineProps<{ items?: Item[] }>(), {
  items: () => [
    { label: 'Commits', from: '12.9B', to: '34.3B', ratio: 34.3 / 12.9 },
    { label: 'Merged pull requests', from: '538M', to: '1.3B', ratio: 1300 / 538 },
    { label: 'CI jobs · Actions', from: '14.0B', to: '45.4B', ratio: 45.4 / 14.0 },
  ],
})

const host = ref<HTMLElement>()
const labels = ref(props.items.map(() => ({ top: { x: 0, y: 0 }, ghost: { x: 0, y: 0 }, base: { x: 0, y: 0 }, mult: 1 })))
const U = 1.25, GAP = 4.6

useStage(host, {
  camera: 'ortho',
  orthoHeight: 8.4,
  setup({ THREE, scene, camera }) {
    const unit = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
    const edges = new THREE.EdgesGeometry(unit)
    const face = (c: string) => new THREE.MeshBasicMaterial({ color: c })
    const solid = [face('#1f4fd1'), face('#1f4fd1'), face('#7d97ea'), face('#1f4fd1'), face('#14379a'), face('#14379a')]
    const ghostMat = [face('#c9cfdc'), face('#c9cfdc'), face('#e4e7ee'), face('#c9cfdc'), face('#d7dce6'), face('#d7dce6')]

    const bars: any[] = []
    props.items.forEach((it, i) => {
      const gx = (i - (props.items.length - 1) / 2) * GAP
      const ghost = new THREE.Mesh(unit, ghostMat)
      ghost.scale.set(1.1, U, 1.1)
      ghost.position.set(gx - 0.75, 0, 0)
      const gl = new THREE.LineSegments(edges, new THREE.LineDashedMaterial({ color: INK, dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.6 }))
      gl.computeLineDistances()
      ghost.add(gl)
      scene.add(ghost)

      const bar = new THREE.Mesh(unit, solid)
      bar.scale.set(1.1, U, 1.1)
      bar.position.set(gx + 0.75, 0, 0)
      bar.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: INK })))
      scene.add(bar)
      bars.push({ bar, ghost, ratio: it.ratio, gx })
    })

    // floor: measured grid + 1x reference
    const ref1 = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-8, U, -0.6), new THREE.Vector3(8, U, -0.6)]),
      new THREE.LineDashedMaterial({ color: GREY, dashSize: 0.12, gapSize: 0.1 }),
    )
    ref1.computeLineDistances()
    scene.add(ref1)

    camera.position.set(4.5, 6.5, 16)
    camera.lookAt(0, 1.9, 0)
    scene.userData.bars = bars
  },
  frame({ THREE, scene, t, project }) {
    const v = new THREE.Vector3()
    scene.userData.bars.forEach((b: any, i: number) => {
      const k = ease((t - 0.5 - i * 0.35) / 1.8)
      const r = 1 + (b.ratio - 1) * k
      b.bar.scale.y = U * r
      const L = labels.value[i]
      L.mult = r
      L.top = project(v.set(b.gx + 0.75, U * r + 0.35, 0))
      L.ghost = project(v.set(b.gx - 0.75, U + 0.1, 0))
      L.base = project(v.set(b.gx, 0, 1.2))
    })
  },
})
</script>

<template>
  <div ref="host" class="stage">
    <template v-for="(it, i) in items" :key="i">
      <div class="top" :style="{ left: `${labels[i].top.x}px`, top: `${labels[i].top.y}px` }">
        <div class="mult num">×{{ labels[i].mult.toFixed(1) }}</div>
      </div>
      <div class="ghost" :style="{ left: `${labels[i].ghost.x}px`, top: `${labels[i].ghost.y}px` }">2025<br>{{ it.from }}</div>
      <div class="base" :style="{ left: `${labels[i].base.x}px`, top: `${labels[i].base.y}px` }">
        <div class="v num">{{ it.to }}</div>
        <div class="l">{{ it.label }}</div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.top, .ghost, .base { position: absolute; white-space: nowrap; }
.top { transform: translate(-50%, -100%); }
.mult { font-size: 40px; color: var(--blue); }
.ghost { transform: translate(-50%, -100%); font-family: var(--mono); font-size: 11px; line-height: 1.35; color: var(--ink-3); text-align: center; padding-bottom: 4px; }
.base { transform: translate(-50%, 0); text-align: center; padding-top: 6px; }
.v { font-size: 46px; color: var(--ink); }
.l { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-2); margin-top: 6px; }
</style>
