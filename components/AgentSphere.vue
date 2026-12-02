<script setup lang="ts">
// 1,000 pull requests on a sphere. Blue = opened by an agent. Click to move from March to September.
import { BLUE, INK, PAPER, dotTexture, useStage } from '../composables/useStage'
import { ref } from 'vue'

const props = withDefaults(defineProps<{ from?: number, to?: number, n?: number }>(), { from: 0.17, to: 0.40, n: 1000 })
const host = ref<HTMLElement>()

// dot size relative to the base material: agent PRs must read from the back of the room
const BLUE_SCALE = 1.9, GREY_SCALE = 0.85

useStage(host, {
  fov: 32,
  setup({ THREE, scene, camera }) {
    const n = props.n, R = 2.55
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), th = new Float32Array(n), scale = new Float32Array(n).fill(GREY_SCALE)
    const ga = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * ga
      pos[i * 3] = Math.cos(a) * r * R; pos[i * 3 + 1] = y * R; pos[i * 3 + 2] = Math.sin(a) * r * R
      th[i] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    geo.setAttribute('aScale', new THREE.BufferAttribute(scale, 1))
    const mat = new THREE.PointsMaterial({ size: 0.15, vertexColors: true, map: dotTexture(), transparent: true, alphaTest: 0.4, fog: true })
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = `attribute float aScale;\n${sh.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * aScale;')}`
    }
    const pts = new THREE.Points(geo, mat)

    const globe = new THREE.Group()
    globe.add(pts)
    const ringMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.22, fog: true })
    const circle = (r: number) => new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 128 }, (_, k) => new THREE.Vector3(Math.cos(k / 128 * Math.PI * 2) * r, 0, Math.sin(k / 128 * Math.PI * 2) * r))), ringMat)
    for (const lat of [-0.6, 0, 0.6]) { const c = circle(Math.sqrt(1 - lat * lat) * R * 1.004); c.position.y = lat * R; globe.add(c) }
    for (let m = 0; m < 3; m++) { const c = circle(R * 1.004); c.rotation.z = Math.PI / 2; c.rotation.y = m * Math.PI / 3; globe.add(c) }
    globe.rotation.z = 0.32
    scene.add(globe)

    const orbit = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 160 }, (_, k) => new THREE.Vector3(Math.cos(k / 160 * Math.PI * 2) * 3.4, 0, Math.sin(k / 160 * Math.PI * 2) * 3.4))),
    new THREE.LineDashedMaterial({ color: BLUE, dashSize: 0.1, gapSize: 0.08, transparent: true, opacity: 0.7 }))
    orbit.computeLineDistances()
    orbit.rotation.x = 1.25; orbit.rotation.y = 0.4
    scene.add(orbit)

    scene.fog = new THREE.Fog(PAPER, 10.5, 14.5)
    camera.position.set(0, 0.6, 12)
    camera.lookAt(0, 0, 0)
    Object.assign(scene.userData, { geo, col, th, scale, n, globe, share: 0, cBlue: new THREE.Color(BLUE), cGrey: new THREE.Color(0xB9BDC4) })
  },
  frame({ scene, t, dt, clicks, still }) {
    const u = scene.userData
    const target = clicks >= 1 ? props.to : t > 0.4 ? props.from : 0
    u.share = still ? props.to : u.share + (target - u.share) * Math.min(1, dt * 2.2)
    for (let i = 0; i < u.n; i++) {
      const agent = u.th[i] < u.share
      const c = agent ? u.cBlue : u.cGrey
      const size = agent ? BLUE_SCALE : GREY_SCALE
      u.scale[i] = still ? size : u.scale[i] + (size - u.scale[i]) * Math.min(1, dt * 6)
      u.col[i * 3] = c.r; u.col[i * 3 + 1] = c.g; u.col[i * 3 + 2] = c.b
    }
    u.geo.attributes.color.needsUpdate = true
    u.geo.attributes.aScale.needsUpdate = true
    u.globe.rotation.y = (still ? 0.8 : t * 0.12)
  },
})
</script>

<template>
  <div ref="host" class="stage" />
</template>
