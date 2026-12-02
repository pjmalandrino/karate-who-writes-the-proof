import * as THREE from 'three'
import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue'
import { onSlideEnter, useIsSlideActive, useSlideContext } from '@slidev/client'

export interface StageCtx {
  THREE: typeof THREE
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera | THREE.OrthographicCamera
  width: number
  height: number
  /** seconds since the slide was entered (huge value in static/print mode) */
  t: number
  dt: number
  clicks: number
  /** true when rendering a single still frame (overview, print, export) */
  still: boolean
  /** project a world point to host-relative CSS pixels */
  project: (v: THREE.Vector3) => { x: number, y: number }
}

interface Options {
  camera?: 'perspective' | 'ortho'
  fov?: number
  /** world units visible vertically for the ortho camera */
  orthoHeight?: number
  setup: (ctx: StageCtx) => void
  frame?: (ctx: StageCtx) => void
}

export const INK = 0x13151A
export const PAPER = 0xF5F3EC
export const BLUE = 0x1F4FD1
export const RED = 0xD63D24
export const GREEN = 0x0B8A62
export const GREY = 0xA9ADB5

export const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3
export const easeInOut = (x: number) => {
  x = Math.min(1, Math.max(0, x))
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2
}

/** Round, crisp dot texture for THREE.Points */
export function dotTexture(): THREE.Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  g.beginPath()
  g.arc(32, 32, 28, 0, Math.PI * 2)
  g.fillStyle = '#fff'
  g.fill()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function useStage(host: Ref<HTMLElement | undefined>, opts: Options) {
  const { $clicks, $renderContext, $scale } = useSlideContext()
  const active = useIsSlideActive()
  const still = !['slide', 'presenter'].includes($renderContext.value as string)

  let renderer: THREE.WebGLRenderer | undefined
  let raf = 0
  let start = performance.now()
  let last = start
  let ro: ResizeObserver | undefined
  const ctx = {} as StageCtx

  function resize() {
    if (!renderer || !host.value) return
    const w = host.value.clientWidth || 1
    const h = host.value.clientHeight || 1
    ctx.width = w
    ctx.height = h
    const dpr = Math.min(3, (window.devicePixelRatio || 1) * Math.max(1, $scale.value || 1))
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    renderer.domElement.style.width = `${w}px`
    renderer.domElement.style.height = `${h}px`
    const cam = ctx.camera
    if (cam instanceof THREE.PerspectiveCamera) {
      cam.aspect = w / h
    }
    else {
      const vh = opts.orthoHeight ?? 10
      const vw = vh * (w / h)
      cam.left = -vw / 2; cam.right = vw / 2; cam.top = vh / 2; cam.bottom = -vh / 2
    }
    cam.updateProjectionMatrix()
  }

  const tmp = new THREE.Vector3()
  function project(v: THREE.Vector3) {
    tmp.copy(v).project(ctx.camera)
    return { x: (tmp.x + 1) / 2 * ctx.width, y: (1 - tmp.y) / 2 * ctx.height }
  }

  function render(now: number) {
    if (!renderer) return
    ctx.t = still ? 1e4 : (now - start) / 1000
    ctx.dt = Math.min(0.05, (now - last) / 1000)
    last = now
    ctx.clicks = still ? 99 : $clicks.value
    opts.frame?.(ctx)
    renderer.render(ctx.scene, ctx.camera)
  }

  function loop(now: number) {
    render(now)
    raf = requestAnimationFrame(loop)
  }
  function play() {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(loop)
  }
  function stop() { cancelAnimationFrame(raf) }

  onMounted(() => {
    if (!host.value) return
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.value.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = opts.camera === 'ortho'
      ? new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 200)
      : new THREE.PerspectiveCamera(opts.fov ?? 35, 1, 0.1, 500)

    Object.assign(ctx, { THREE, renderer, scene, camera, width: 1, height: 1, t: 0, dt: 0, clicks: 0, still, project })
    resize()
    opts.setup(ctx)
    resize()
    ro = new ResizeObserver(() => { resize(); if (still || !active.value) render(performance.now()) })
    ro.observe(host.value)

    if (still || !active.value) render(performance.now())
    if (!still && active.value) play()
  })

  if (!still) {
    onSlideEnter(() => { start = performance.now(); last = start })
    watch(active, (a) => { a ? play() : stop() })
  }

  onBeforeUnmount(() => {
    stop()
    ro?.disconnect()
    if (renderer) {
      ctx.scene?.traverse((o: any) => {
        o.geometry?.dispose?.()
        const m = o.material
        if (Array.isArray(m)) m.forEach(x => x.dispose())
        else m?.dispose?.()
      })
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  })

  return { ctx }
}
