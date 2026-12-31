import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { LAST, PALETTES } from './content/palette'
import type { Stage, StageState } from './gl/stage'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const COLORS = PALETTES.map((p) => ({ bg: p.bg, accent: p.b }))
COLORS[4]!.accent = '#F0937A'
COLORS[5]!.accent = '#A5ACFB'
COLORS[6]!.accent = '#FFC56B'
COLORS[LAST]!.accent = '#F5F3EE'
const mixBg = COLORS.slice(0, -1).map((c, i) => gsap.utils.interpolate(c.bg, COLORS[i + 1]!.bg))
const mixAccent = COLORS.slice(0, -1).map((c, i) => gsap.utils.interpolate(c.accent, COLORS[i + 1]!.accent))
/** Tracking of the big Latin type, in em. Must match .word in the stylesheet. */
const TRACK = -0.032
const ease = (x: number) => { x = Math.min(1, Math.max(0, (x - 0.15) / 0.7)); return x * x * (3 - 2 * x) }

/** Scroll is the timeline. This turns it into a chapter position, moves the words, and tints the page. */
export class Story {
  readonly state: StageState = { t: 0, local: new Array<number>(LAST + 1).fill(0) }
  stage: Stage | null = null
  /** Called when a different chapter takes the screen. */
  onChapter: ((i: number) => void) | null = null
  private lenis: Lenis | null = null
  private tl: gsap.core.Timeline | null = null
  private tops: number[] = []
  private vh = 1
  private at = -1
  private lastT = -1
  private width = 0
  private root = document.documentElement
  private tick = (time: number, delta: number) => {
    this.lenis?.raf(time * 1000)
    if (this.stage) {
      if (this.state.t > LAST - 1) this.stage.horizon = this.ground()
      this.stage.frame(delta / 1000, this.state)
    }
  }

  /** The horizon runs along the top of the maker's note, wherever that has scrolled to. */
  private ground() {
    const m = this.app.querySelector('.maker')
    if (!m) return -0.42
    const tall = this.stage!.height
    return Math.max(this.stage!.upright ? -0.5 : -0.43, 0.5 - (m.getBoundingClientRect().top - 6) / tall)
  }

  constructor(private app: HTMLElement, private still: boolean) {
    if (!still) {
      this.lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, anchors: false })
      this.lenis.on('scroll', ScrollTrigger.update)
    }
    gsap.ticker.lagSmoothing(0)
    gsap.ticker.add(this.tick)
    this.build()
    addEventListener('resize', this.resize)
  }

  attach(stage: Stage | null) {
    this.stage = stage
    this.settle()
  }

  destroy() {
    removeEventListener('resize', this.resize)
    gsap.ticker.remove(this.tick)
    this.tl?.scrollTrigger?.kill()
    this.tl?.kill()
    this.lenis?.destroy()
    this.root.classList.remove('last')
  }

  private resize = () => {
    this.stage?.resize()
    const svh = this.measure()
    this.settle()
    if (innerWidth !== this.width || Math.abs(svh - this.vh) > 2) this.build()
  }

  /** Phones hide their bars while you read. Hand most of that new room to the words and the sculpture. */
  private settle() {
    const extra = innerWidth < innerHeight ? Math.max(0, Math.min(180, innerHeight - this.vh)) * 0.62 : 0
    this.root.style.setProperty('--drop', extra.toFixed(0) + 'px')
    if (this.stage) this.stage.sight = this.vh + extra * 0.8
  }

  /** 100svh in pixels: the one height that does not move with the address bar. */
  private measure() {
    const pin = this.app.querySelector<HTMLElement>('.pin')
    return pin?.offsetHeight ?? innerHeight
  }

  /** Every headline is set to the same width, whatever its length. */
  fit() {
    const high = this.measure()
    const cap = high * (innerWidth < 900 ? 0.2 : high < 760 ? 0.24 : 0.29)
    const pen = document.createElement('canvas').getContext('2d')!
    this.app.querySelectorAll<HTMLElement>('[data-fit]').forEach((el) => {
      const word = el.querySelector<HTMLElement>('.fit')!
      const col = el.closest<HTMLElement>('.copy')!.clientWidth
      const arabic = !!el.closest('.ar')
      const text = word.textContent!.toUpperCase()
      // measured by its ink, not its box, so every line starts and ends on the same edge
      pen.font = arabic ? '900 200px Cairo' : '800 200px Syne'
      pen.direction = arabic ? 'rtl' : 'ltr'
      const m = pen.measureText(text)
      const ink = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 200 + (arabic ? 0 : (text.length - 1) * TRACK)
      const size = Math.min(col / ink, cap * (arabic ? 1.05 : 1))
      const lead = arabic ? m.actualBoundingBoxRight : m.actualBoundingBoxLeft
      el.style.setProperty('--fs', size.toFixed(2))
      el.style.setProperty('--lead', (lead / 200).toFixed(4) + 'em')
    })
  }

  build() {
    this.tl?.scrollTrigger?.kill()
    this.tl?.kill()
    this.width = innerWidth
    this.fit()
    const vh = (this.vh = this.measure())
    const sections = [...this.app.querySelectorAll<HTMLElement>('.ch')]
    const y0 = scrollY
    this.tops = sections.map((s) => s.getBoundingClientRect().top + y0)
    const max = this.root.scrollHeight - innerHeight
    const S = this.state
    S.t = 0
    S.local.fill(0)
    const tl = (this.tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: this.paint }))
    const shift = this.still ? 0 : 1

    sections.forEach((s, i) => {
      const top = this.tops[i]!
      if (i === LAST) return
      const end = top + s.offsetHeight - vh
      const words = s.querySelectorAll('.fit')
      const rest = s.querySelectorAll('[data-in]')
      tl.to(S.local, { [i]: 1, duration: end - top + vh * (i ? 0.5 : 0) }, i ? top - vh * 0.5 : 0)
      if (i) {
        const a = top - vh * 0.22
        tl.fromTo(words, { yPercent: 150 * shift, opacity: this.still ? 0 : 1 }, { yPercent: 0, opacity: 1, duration: vh * 0.34, ease: 'power3.out', stagger: vh * 0.04 }, a)
        tl.fromTo(rest, { opacity: 0, y: 34 * shift }, { opacity: 1, y: 0, duration: vh * 0.24, ease: 'power2.out', stagger: vh * 0.055 }, a + vh * 0.14)
      }
      const b = end - vh * 0.34
      tl.to(rest, { opacity: 0, y: -22 * shift, duration: vh * 0.16, ease: 'power1.in', stagger: { each: vh * 0.025, from: 'end' } }, b)
      tl.to(words, { yPercent: -150 * shift, opacity: this.still ? 0 : 1, duration: vh * 0.24, ease: 'power2.in' }, b + vh * 0.08)
      const next = this.tops[i + 1]!
      const from = b + vh * 0.02, to = i === LAST - 1 ? next + vh * 0.02 : next + vh * 0.12
      tl.to(S, { t: i + 1, duration: to - from, ease: 'sine.inOut' }, from)
    })
    tl.set({}, {}, max)
    ScrollTrigger.create({ animation: tl, start: 0, end: () => `+=${max}`, scrub: true, trigger: document.body })
    this.settle()
    this.lenis?.resize()
    ScrollTrigger.refresh()
    this.lastT = -1
    this.paint()
  }

  private paint = () => {
    const t = this.state.t
    if (Math.abs(t - this.lastT) < 0.0008) return
    this.lastT = t
    const i = Math.min(LAST - 1, Math.floor(t)), k = ease(t - i), st = this.root.style
    st.setProperty('--bg', mixBg[i]!(k))
    st.setProperty('--accent', mixAccent[i]!(k))
    st.setProperty('--at', t.toFixed(3))
    st.setProperty('--scrim', String(1 - Math.min(1, Math.max(0, (t - LAST + 0.8) / 0.6)) * 0.75))
    const now = Math.round(t)
    if (now === this.at) return
    this.at = now
    this.onChapter?.(now)
    this.app.querySelectorAll('.ch').forEach((c, j) => c.classList.toggle('on', j === now))
    this.root.classList.toggle('last', now === LAST)
    this.app.querySelectorAll('.rail a').forEach((a, j) => (j === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', COLORS[now]!.bg)
  }

  get chapter() { return Math.max(0, this.at) }

  /** Scroll position where a chapter is fully set. */
  private place(i: number) {
    if (i <= 0) return 0
    return Math.round(i === LAST ? this.tops[LAST]! + 2 : this.tops[i]! + this.vh * 0.42)
  }

  go(i: number, now = false) {
    const y = this.place(i)
    if (now || !this.lenis) { this.lenis ? this.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); ScrollTrigger.update(); return }
    const far = Math.abs(y - scrollY) / this.vh
    this.lenis.scrollTo(y, { duration: Math.min(3.2, 1.1 + far * 0.16), easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), force: true })
  }

  to(y: number) { this.lenis ? this.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); ScrollTrigger.update() }
  hold(on: boolean) { on ? this.lenis?.stop() : this.lenis?.start() }
}
