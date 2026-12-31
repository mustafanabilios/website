import gsap from 'gsap'
import { APPS } from './content/apps'
import { LAST } from './content/palette'
import { EMAIL, UI } from './content/site'
import { chapterNames } from './views/home'
import { href, type Route } from './route'
import { long } from './views/parts'

const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

/** A thin ring that follows the mouse and settles around round buttons, which lean toward it. */
export function pointer(onMove: (x: number, y: number) => void) {
  if (!fine) return
  const ring = document.createElement('i')
  ring.className = 'ring'
  ring.setAttribute('aria-hidden', 'true')
  if (!still) document.body.append(ring)
  const x = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' }), y = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' })
  const sc = gsap.quickTo(ring, 'scale', { duration: 0.45, ease: 'power3' })
  let held: HTMLElement | null = null
  const release = () => {
    if (held) gsap.to(held, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.45)' })
    held = null
  }
  addEventListener('pointermove', (e) => {
    onMove((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    if (still) return
    ring.style.opacity = '.9'
    const el = (e.target as Element).closest?.<HTMLElement>('[data-magnetic], .rail a, .menu, .lang')
    if (el?.hasAttribute('data-magnetic')) {
      if (held !== el) { release(); held = el }
      const r = el.getBoundingClientRect()
      const mx = Number(gsap.getProperty(el, 'x')), my = Number(gsap.getProperty(el, 'y'))
      const cx = r.left - mx + r.width / 2, cy = r.top - my + r.height / 2
      gsap.to(el, { x: (e.clientX - cx) * 0.24, y: (e.clientY - cy) * 0.24, duration: 0.5, ease: 'power3' })
      const round = Math.abs(r.width - r.height) < 4
      x(round ? cx + (e.clientX - cx) * 0.24 : e.clientX)
      y(round ? cy + (e.clientY - cy) * 0.24 : e.clientY)
      sc(round ? (r.width / 34) * 1.26 : 0.4)
      return
    }
    release()
    x(e.clientX)
    y(e.clientY)
    sc(el ? 1.5 : 1)
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => { ring.style.opacity = '0'; release() })
}

/** The full-screen index. */
export function openIndex(r: Route, current: number, on: { jump: (i: number) => void; close: () => void }) {
  const l = r.lang
  const ids = ['studio', ...APPS.map((a) => a.id), 'index']
  const hues = ['#F5C04A', ...APPS.map((a) => a.accent), '#F5F3EE']
  const d = document.createElement('dialog')
  d.className = 'sheet'
  d.setAttribute('aria-label', UI.index[l])
  d.innerHTML = `<div class="sheet-top"><b>${UI.mark[l]}</b><button type="button" data-close>${UI.close[l]}</button></div>
  <ol>${chapterNames(l).map((n, i) => `<li><a href="${i > 0 && i < LAST ? href({ kind: 'home', lang: l, app: APPS[i - 1]!.id }) : href({ kind: 'home', lang: l }) + '#' + ids[i]}" data-go="${i}"${i > 0 && i < LAST ? long(n) : ''} style="--c:${hues[i]}"${i === current ? ' aria-current="true"' : ''}><bdi>${n}</bdi></a></li>`).join('')}</ol>
  <p class="sheet-foot"><a href="${href({ kind: 'doc', lang: l, doc: 'support' })}" data-nav>${UI.support[l]}</a><a href="${href({ kind: 'doc', lang: l, doc: 'privacy' })}" data-nav>${UI.privacy[l]}</a><a href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a></p>`
  document.body.append(d)
  d.addEventListener('close', () => { d.remove(); on.close() })
  d.addEventListener('click', (e) => {
    const t = e.target as Element
    const go = t.closest<HTMLElement>('[data-go]')
    if (go) { e.preventDefault(); d.close(); on.jump(Number(go.dataset.go)) }
    else if (t.closest('[data-close], [data-nav]')) d.close()
  })
  d.showModal()
}
