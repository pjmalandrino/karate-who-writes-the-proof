<script setup lang="ts">
// Cover: a lattice of code changes crossed by a verification plane.
// Behind the plane, changes are proven (green) or caught (red). Ahead, unproven (grey).
import { ref } from 'vue'
import { BLUE, GREEN, INK, RED, dotTexture, useStage } from '../composables/useStage'

const host = ref<HTMLElement>()
const tag = ref({ x: 0, y: 0, proven: 0, caught: 0, total: 0 })

const NX = 26, NY = 9, NZ = 9, S = 0.46
const W = (NX - 1) * S

useStage(host, {
  fov: 30,
  setup({ THREE, scene, camera }, ) {
    const n = NX * NY * NZ
    const pos = new Float32Array(n * 3)
    const col = new Float32Array(n * 3)
    const fail = new Uint8Array(n)
    let i = 0
    for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) for (let z = 0; z < NZ; z++) {
      const j = () => (Math.random() - 0.5) * 0.08
      pos[i * 3] = x * S - W / 2 + j()
      pos[i * 3 + 1] = y * S - ((NY - 1) * S) / 2 + j()
      pos[i * 3 + 2] = z * S - ((NZ - 1) * S) / 2 + j()
      fail[i] = Math.random() < 0.045 ? 1 : 0
      i++
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.12, vertexColors: true, map: dotTexture(), transparent: true, alphaTest: 0.4, sizeAttenuation: true,
    }))
    scene.add(pts)

    // plot box
    const H = (NY - 1) * S + 0.5, D = (NZ - 1) * S + 0.5
    const box = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(W + 0.5, H, D)),
      new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.28 }),
    )
    scene.add(box)

    // verification plane
    const plane = new THREE.Group()
    plane.add(new THREE.Mesh(
      new THREE.PlaneGeometry(D + 0.6, H + 0.6),
      new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false }),
    ))
    plane.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(D + 0.6, H + 0.6)),
      new THREE.LineBasicMaterial({ color: BLUE }),
    ))
    plane.rotation.y = Math.PI / 2
    scene.add(plane)

    const cGrey = new THREE.Color(0x8E939C), cGreen = new THREE.Color(GREEN), cRed = new THREE.Color(RED)
    const anchor = new THREE.Vector3()

    Object.assign(scene.userData, { geo, col, pos, fail, n, plane, cGrey, cGreen, cRed, H, D, anchor })
    camera.position.set(0, 0, 1)
  },
  frame({ scene, camera, t, still, project }) {
    const u = scene.userData
    const SWEEP = 9, HOLD = 2.5
    const phase = still ? 0.66 : ((t % (SWEEP + HOLD)) / SWEEP)
    const px = -W / 2 - 0.4 + Math.min(1, phase) * (W + 0.8)
    u.plane.position.x = px

    let proven = 0, caught = 0
    for (let i = 0; i < u.n; i++) {
      const behind = u.pos[i * 3] < px
      const c = !behind ? u.cGrey : u.fail[i] ? u.cRed : u.cGreen
      if (behind) u.fail[i] ? caught++ : proven++
      u.col[i * 3] = c.r; u.col[i * 3 + 1] = c.g; u.col[i * 3 + 2] = c.b
    }
    u.geo.attributes.color.needsUpdate = true

    const a = 0.62 + (still ? 0 : Math.sin(t * 0.12) * 0.18)
    camera.position.set(Math.sin(a) * 23, 7, Math.cos(a) * 23)
    camera.lookAt(0.2, -0.6, 0)

    u.anchor.set(px, u.H / 2 + 0.3, -u.D / 2 - 0.3)
    const p = project(u.anchor)
    tag.value = { x: p.x, y: p.y, proven, caught, total: u.n }
  },
})
</script>

<template>
  <div ref="host" class="stage">
    <div class="ptag" :style="{ left: `${tag.x}px`, top: `${tag.y}px` }">
      <div class="k">verification plane</div>
      <div><span class="tint-green">{{ tag.proven.toLocaleString('en-US') }}</span> proven · <span class="tint-red">{{ tag.caught }}</span> caught</div>
    </div>
  </div>
</template>

<style scoped>
.ptag {
  position: absolute;
  transform: translate(-50%, -100%);
  font-family: var(--mono);
  font-size: 11px;
  line-height: 1.5;
  color: var(--ink-2);
  white-space: nowrap;
  padding: 0 0 8px;
  border-bottom: 1px solid var(--blue);
  text-align: center;
}
.k { color: var(--blue); text-transform: uppercase; letter-spacing: .14em; font-size: 9.5px; }
</style>
