import { Euler, Group, LinearSRGBColorSpace, NoToneMapping, type Object3D, PerspectiveCamera, Scene, Vector2, WebGLRenderer } from 'three'
import { Backdrop } from './backdrop'
import { BloomSphere } from './bloom-sphere'
import { LAST } from '../content/palette'
import { GoldenLine, OPEN } from './golden-line'
import { Growth } from './growth'
import { Lens } from './lens'
import { Nodes } from './nodes'
import { LINEAR } from './palette'
import { Particles } from './particles'
import { Post } from './post'
import { Signature, signatureDust } from './signature'
import { U, clamp01, lerp, smooth, type Frame, type Sculpture } from './shared'
import { Vault } from './vault'

const Z = 9.4, FOV = 35
const VIEW = 2 * Math.tan((FOV * Math.PI) / 360) * Z
/** Sharpness steps. The stage starts at the first and steps down only if the phone falls behind. */
const STEPS = [2, 1.6, 1.3, 1, 0.8]

export interface StageState { t: number; local: number[] }

export class Stage {
  private r: WebGLRenderer
  private scene = new Scene()
  private cam = new PerspectiveCamera(FOV, 1, 0.1, 40)
  private rig = new Group()
  private post: Post
  private back = new Backdrop()
  private dust: Particles
  private parts: Sculpture[]
  private lens = new Lens()
  private name = new Signature()
  private vault = new Vault()
  private nodes = new Nodes()
  private sphere = new BloomSphere()
  private growth = new Growth()
  private line = new GoldenLine()

  private w = 1
  private h = 1
  private step = 0
  private slow = 0
  private before = 0
  private last = 0
  private fixed = false
  private seen = 0
  private spent = 0
  private time = 0
  private shown = -1
  private pointer = new Vector2()
  private lean = new Vector2()
  private side = 1
  private sideTo = 1
  private intro = 0
  private introTo = 0
  private smoothT = 0
  private e = new Euler()
  readonly touch = matchMedia('(pointer: coarse)').matches

  constructor(canvas: HTMLCanvasElement, private still: boolean) {
    this.r = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false })
    this.r.outputColorSpace = LinearSRGBColorSpace // the last pass encodes by itself
    this.r.toneMapping = NoToneMapping
    this.r.info.autoReset = true
    const small = Math.min(innerWidth, innerHeight) < 700
    const count = small ? 11000 : (navigator.hardwareConcurrency ?? 4) >= 8 ? 26000 : 18000

    this.dust = new Particles(signatureDust(count), count)
    this.dust.uniforms.uDot.value = small ? 0.021 : 0.0165
    this.post = new Post(this.r)

    // glass is drawn last, over a picture of everything behind it
    const asGlass = (o: Object3D) => o.traverse((c) => c.layers.set(1))
    asGlass(this.vault.group)
    asGlass(this.lens.group.children[3]!)
    asGlass(this.lens.group.children[4]!)
    this.nodes.group.traverse((c) => c.renderOrder === 3 && c.layers.set(1))
    asGlass(this.sphere.group.children[1]!)

    this.rig.add(this.dust.points, this.dust.web, this.name.group, this.vault.group, this.nodes.group, this.lens.group, this.lens.subs, this.sphere.group, this.sphere.orbit, this.growth.group, this.line.group)
    this.scene.add(this.back.mesh, this.rig)
    this.cam.position.z = Z
    this.parts = [this.back, this.dust, this.name, this.vault, this.nodes, this.lens, this.sphere, this.growth, this.line]
    this.resize(true)
  }

  /** Build every shader before the curtain lifts, so no chapter stutters the first time it is seen. */
  async warm() {
    const hidden: Object3D[] = []
    this.scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true } })
    this.cam.layers.enableAll()
    try { await this.r.compileAsync(this.scene, this.cam) } finally { hidden.forEach((o) => (o.visible = false)) }
  }

  enter() { this.introTo = 1; if (this.still) this.intro = 1 }
  mirror(rtl: boolean, now = false) { this.sideTo = rtl ? -1 : 1; this.line.speak(rtl ? 'ar' : 'en'); if (now) this.side = this.sideTo }
  point(x: number, y: number) { this.pointer.set(x, y) }
  /** Height of the last horizon, as a share of the screen from its middle. The story keeps it under the index. */
  horizon = -0.42
  /** The part of the screen that is always in view. On a phone the canvas reaches further, under the address bar. */
  sight = 0
  get height() { return this.h }
  get upright() { return this.w / this.h <= 1.02 }
  hue(i: number) { this.back.hue = i }

  resize(force = false) {
    const w = innerWidth
    // phones change height when the address bar folds away; the canvas is already tall enough for both
    const h = Math.max(this.r.domElement.clientHeight || innerHeight, innerHeight)
    if (!force && w === this.w && Math.abs(h - this.h) < 2) return
    this.w = w
    this.h = h
    this.apply()
  }

  private apply() {
    const dpr = Math.min(devicePixelRatio || 1, 2, STEPS[this.step]!)
    this.r.setPixelRatio(dpr)
    this.r.setSize(this.w, this.h, false)
    const s = this.r.getDrawingBufferSize(new Vector2())
    this.post.size(s.x, s.y, this.step < 2 ? 4 : this.step < 4 ? 2 : 0)
    this.dust.uniforms.uPx.value = s.y / (2 * Math.tan((FOV * Math.PI) / 360))
    this.cam.aspect = this.w / this.h
    this.shown = -1
  }

  /** Watch the pace, and give up sharpness before giving up smoothness. */
  private pace(dt: number) {
    if (dt > 0.25 || document.hidden) return
    this.seen++
    this.spent += dt
    if (this.seen < 45) return
    const avg = this.spent / this.seen
    this.seen = this.spent = 0
    if (this.fixed) return
    if (this.before) {
      // a sharper picture was not the problem (a phone in Low Power Mode draws 30 a second whatever we do)
      const helped = avg < this.before * 0.9
      this.before = 0
      if (!helped) { this.fixed = true; this.step = this.last; this.apply(); return }
    }
    this.slow = avg > 0.0235 ? this.slow + 1 : 0
    if (this.slow >= 2 && this.step < STEPS.length - 1) {
      this.last = this.step
      while (this.step < STEPS.length - 1 && STEPS[this.step]! >= Math.min(devicePixelRatio || 1, 2)) this.step++
      if (STEPS[this.step]! >= Math.min(devicePixelRatio || 1, 2)) return
      this.slow = 0
      this.before = avg
      this.apply()
    }
  }

  frame(dt: number, s: StageState) {
    this.pace(dt)
    dt = Math.min(dt, 0.05)
    if (!this.still) this.time += dt
    const ease = (k: number) => 1 - Math.exp(-dt * k)
    this.smoothT = this.still ? Math.round(s.t) : lerp(this.smoothT, s.t, ease(this.touch ? 11 : 16))
    if (Math.abs(this.smoothT - s.t) > 1.2) this.smoothT = lerp(this.smoothT, s.t, 0.5)
    this.side = lerp(this.side, this.sideTo, this.still ? 1 : ease(3.2))
    this.intro = this.introTo ? Math.min(1, this.intro + dt / 2.1) : this.intro

    // on touch the sculpture drifts by itself; with a mouse it leans toward the pointer
    const tx = this.still ? 0 : this.touch ? Math.sin(this.time * 0.31) * 0.55 : this.pointer.x
    const ty = this.still ? 0 : this.touch ? Math.cos(this.time * 0.23) * 0.4 : this.pointer.y
    this.lens.upright = this.upright
    this.lean.x = lerp(this.lean.x, tx, ease(2.6))
    this.lean.y = lerp(this.lean.y, ty, ease(2.6))

    const t = this.smoothT
    if (this.still && Math.abs(t - this.shown) < 1e-4 && this.side === this.sideTo) return // nothing moved
    this.shown = t
    this.light(t)
    this.pose(t, s.local)
    const f: Frame = { time: this.time, dt, t, local: s.local, px: this.lean.x, py: this.lean.y, still: this.still, intro: 1 - Math.pow(1 - this.intro, 2) }
    U.uTime.value = this.time
    U.uTilt.value.set(this.lean.x, this.lean.y)
    this.parts.forEach((p) => p.update(f))
    this.post.spill = lerp(0.2, 0.42, smooth(0.05, 0.6, t))
    this.post.streak = smooth(2.75, 3, t) * (1 - smooth(3.05, 3.4, t)) * clamp01(s.local[3]! * 2.2)

    const glassy = this.vault.group.visible || this.nodes.group.visible || this.lens.group.visible || this.sphere.group.visible
    if (glassy) {
      this.cam.layers.set(0)
      this.r.setRenderTarget(this.post.back)
      U.uRes.value.set(this.post.back.width, this.post.back.height)
      this.r.render(this.scene, this.cam)
      U.uRes.value.set(this.post.main.width, this.post.main.height)
    }
    this.cam.layers.enableAll()
    this.r.setRenderTarget(this.post.main)
    this.r.render(this.scene, this.cam)
    this.post.render()
  }

  /** Cross-fade the whole light rig. */
  private light(t: number) {
    const i = Math.min(LAST - 1, Math.floor(t)), k = smooth(0.15, 0.85, t - i)
    const a = LINEAR[i]!, b = LINEAR[i + 1]!
    // two far-apart hues meet in grey, so the lamps dim while they change places
    const dip = 1 - 0.6 * Math.sin(Math.PI * k)
    U.uBg.value.lerpColors(a.bg, b.bg, k)
    U.uA.value.lerpColors(a.a, b.a, k).multiplyScalar(dip)
    U.uB.value.lerpColors(a.b, b.b, k).multiplyScalar(dip)
    U.uC.value.lerpColors(a.c, b.c, k).multiplyScalar(dip)
    U.uKey.value.lerpColors(a.key, b.key, k)
  }

  /** Where the sculpture stands on the page, and how each one is turned. */
  private pose(t: number, local: number[]) {
    const wide = this.cam.aspect > 1.02
    const end = smooth(LAST - 0.9, LAST - 0.1, t)
    const first = 1 - smooth(0.2, 0.9, t)
    const sx = wide ? lerp(0.385 + first * 0.095, 0, end) * this.side : 0
    const sy = wide ? 0.02 * (1 - end) : lerp(1 - (0.58 * (this.sight || this.h)) / this.h, 0, end)
    this.cam.position.set(this.lean.x * 0.28, this.lean.y * 0.18, Z)
    this.cam.lookAt(0, 0, 0)
    this.cam.updateProjectionMatrix()
    this.cam.projectionMatrix.elements[8] = -sx
    this.cam.projectionMatrix.elements[9] = -sy
    this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert()
    this.back.center.set((sx * this.cam.aspect) / 2, sy / 2)
    const fit = wide
      ? clamp01((VIEW * this.cam.aspect * 0.56) / 4.15)
      : Math.min((VIEW * this.cam.aspect * 0.93) / 4.15, (0.43 * VIEW * (this.sight || this.h)) / this.h / 3.6)
    this.rig.scale.setScalar(fit)
    // the signature is wide and low: beside the headline it steps back a little, on a phone it takes the full width
    const room = wide ? Math.min(0.88, this.cam.aspect * 0.54) : (VIEW * this.cam.aspect * 0.9) / 4.02 / fit
    const size = Math.min(room, 1.25)
    this.name.group.scale.setScalar(size)
    this.dust.uniforms.uName.value = size

    // the last chapter is laid out on the screen, not around the sculpture
    const floor = this.horizon
    this.back.floor = floor
    const u = this.dust.uniforms
    u.uView.value = VIEW / fit
    u.uAspect.value = this.cam.aspect
    u.uFloor.value = floor - sy / 2
    u.uFocus.value = Z
    this.line.low = !wide
    u.uLow.value = wide ? 0 : 1
    this.line.floor = u.uFloor.value * u.uView.value
    this.line.span = u.uView.value * this.cam.aspect * 1.3

    const T = this.time, m = this.side, l = (i: number) => local[i] ?? 0
    const lx = this.lean.x * 0.22, ly = -this.lean.y * 0.14
    const flat = smooth(OPEN[0], OPEN[1], l(6)) // the tower leans; the sentence faces you
    const turn: [number, number, number][] = [
      [0.03 + ly * 1.3 - l(0) * 0.1, (Math.sin(T * 0.32) * 0.2 - l(0) * 0.35) * m + lx * 1.5, 0],
      [0.2 + ly, (-0.62 + l(1) * 0.42 + Math.sin(T * 0.3) * 0.07) * m + lx, 0],
      [0.06 + ly, (0.22 + Math.sin(T * 0.22) * 0.16) * m + lx, 0],
      [0.09 + ly, (-0.74 + l(3) * 0.26 + Math.sin(T * 0.26) * 0.05) * m + lx, 0],
      [ly * 0.7, lx, 0],
      [0.12 + ly, T * 0.06 + l(5) * 1.3 + lx, 0],
      [lerp(0.17, 0.02, flat) + ly * lerp(1, 0.6, flat), lx * lerp(1, 0.9, flat), lerp(0.07, 0, flat) * m],
      [0, 0, 0],
    ]
    const g = [this.name.group, this.vault.group, this.nodes.group, this.lens.group, this.sphere.group, this.growth.group, this.line.group]
    turn.forEach((q, i) => {
      this.e.set(q[0], q[1], q[2])
      if (g[i]) g[i]!.rotation.copy(this.e)
      const probe = this.probe
      probe.rotation.copy(this.e)
      if (i === 4) { probe.rotation.set(0.42 + ly, lx, -0.16); this.sphere.orbit.rotation.copy(probe.rotation) }
      probe.updateMatrix()
      this.dust.rot[i]!.setFromMatrix4(probe.matrix)
    })
  }
  private probe = new Group()
}
