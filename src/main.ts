import './styles.css'
import { APPS } from './content/apps'
import { LAST } from './content/palette'
import { copyNumber } from './copies'
import type { Stage } from './gl/stage'
import { fromLocation, href, pathOf, type Route } from './route'
import { Story } from './story'
import { openIndex, pointer } from './ui'
import { connect } from './views/computer'
import { meta, render } from './views/page'
import { other } from './views/parts'

const root = document.documentElement
const app = document.getElementById('app')!
const canvas = document.querySelector<HTMLCanvasElement>('.gl')!
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
/** A build that lives inside another page keeps its place in memory, not in the address bar. */
const memory = import.meta.env.VITE_MEMORY === '1'

let route: Route = memory ? { kind: 'home', lang: /^ar\b/i.test(navigator.language) ? 'ar' : 'en' } : fromLocation(location.pathname)
let story: Story | null = null
let stage: Stage | null = null
let staging: Promise<Stage | null> | null = null

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function getStage(): Promise<Stage | null> {
  return (staging ??= (async () => {
    try {
      const { Stage } = await import('./gl/stage')
      const s = new Stage(canvas, still)
      s.mirror(route.lang === 'ar', true)
      await Promise.race([s.warm(), wait(3500)])
      return (stage = s)
    } catch (e) {
      console.warn('3D is not available here, showing the page without it.', e)
      root.classList.add('no-gl')
      return null
    }
  })())
}

function dress(r: Route) {
  root.lang = r.lang
  root.dir = r.lang === 'ar' ? 'rtl' : 'ltr'
  root.classList.toggle('paper', r.kind !== 'home')
  const m = meta(r)
  document.title = m.title
  document.querySelector('meta[name=description]')?.setAttribute('content', m.description)
  if (r.kind !== 'home') {
    for (const k of ['--bg', '--accent', '--scrim']) root.style.removeProperty(k)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#050608')
  }
}

/** Put a route on the page. `y` restores a scroll position. */
async function mount(r: Route, y?: number) {
  const key = r.kind === 'missing' ? '404' : pathOf(r)
  const swap = app.dataset.r !== key || !app.childElementCount
  story?.destroy()
  story = null
  route = r
  dress(r)
  if (swap) { app.innerHTML = render(r); app.dataset.r = key }
  if (r.kind !== 'home') { scrollTo(0, y ?? 0); root.classList.add('ready'); return }

  await Promise.race([document.fonts.ready, wait(1500)])
  const s = (story = new Story(app, still))
  const chapter = r.app ? APPS.find((a) => a.id === r.app)!.chapter : !memory && location.hash === '#index' ? LAST : 0
  if (y !== undefined) s.to(y)
  else s.go(chapter, true)
  // the address follows the chapter, so a copied link opens where you are
  s.onChapter = (i) => {
    route = { kind: 'home', lang: route.lang, app: APPS[i - 1]?.id }
    app.dataset.r = pathOf(route)
    dress(route)
    if (!memory) history.replaceState(history.state, '', href(route) + (i === LAST ? '#index' : ''))
  }
  const st = await getStage()
  if (story !== s) return
  s.attach(st)
  st?.mirror(r.lang === 'ar')
  root.classList.add('ready')
  st?.enter()
  if (import.meta.env.MODE === 'shots') Object.assign(window, { __story: s, __stage: st })
}

async function navigate(r: Route, push = true) {
  if (push && !memory) {
    history.replaceState({ y: scrollY }, '')
    history.pushState({}, '', href(r))
  }
  if (!root.classList.contains('no-gl') && !still) { root.classList.remove('ready'); await wait(420) }
  await mount(r)
  const h = app.querySelector<HTMLElement>('h1')
  h?.setAttribute('tabindex', '-1')
  h?.focus({ preventScroll: true })
}

/** Same place, other language: the words change, the sculpture slides across. */
async function flip() {
  const to = other(route)
  try { localStorage.setItem('lang', to.lang) } catch { /* private mode */ }
  if (!memory) history.replaceState(history.state, '', href(to))
  const y = scrollY
  if (!still) await app.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished
  stage?.mirror(to.lang === 'ar')
  await mount(to, y)
  app.getAnimations().forEach((a) => a.cancel())
  if (!still) app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' })
  app.querySelector<HTMLElement>('[data-lang]')?.focus({ preventScroll: true })
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const t = e.target as Element
  const jump = t.closest<HTMLElement>('[data-jump]')
  if (jump && story) { e.preventDefault(); story.go(Number(jump.dataset.jump)); return }
  if (t.closest('[data-lang]')) { e.preventDefault(); void flip(); return }
  if (t.closest('[data-index]')) {
    story?.hold(true)
    openIndex(route, story ? story.chapter : -1, {
      close: () => story?.hold(false),
      jump: (i) => {
        story?.hold(false)
        if (story) story.go(i)
        else void navigate({ kind: 'home', lang: route.lang, app: APPS.find((a) => a.chapter === i)?.id }).then(() => i === LAST && story?.go(LAST, true))
      },
    })
    return
  }
  const apk = t.closest('[data-apk]')?.parentElement?.querySelector<HTMLElement>('.official')
  if (apk) void copyNumber(apk, route.lang) // the link itself goes on and brings the file
  const nav = t.closest<HTMLAnchorElement>('a[data-nav]')
  if (nav) {
    e.preventDefault()
    const to = fromLocation(memory ? nav.getAttribute('href')! : new URL(nav.href).pathname)
    if (to.kind === 'home' && !to.app && story) story.go(0)
    else void navigate(to)
  }
})

document.addEventListener('submit', (e) => {
  const form = (e.target as Element).closest<HTMLFormElement>('form[data-connect]')
  if (form) { e.preventDefault(); connect(form) }
})

// a keyboard that reaches a link in another chapter brings that chapter with it
app.addEventListener('focusin', (e) => {
  const ch = (e.target as Element).closest<HTMLElement>('.ch:not(.end)')
  if (ch && story && (e.target as Element).matches(':focus-visible') && Number(ch.dataset.ch) !== story.chapter) story.go(Number(ch.dataset.ch))
})
app.addEventListener('pointerover', (e) => {
  const li = (e.target as Element).closest<HTMLElement>('[data-hue]')
  stage?.hue(li ? Number(li.dataset.hue) - 1 : -1)
})
addEventListener('popstate', (e) => { if (!memory) void mount(fromLocation(location.pathname), (e.state as { y?: number } | null)?.y) })

if (!memory) history.scrollRestoration = 'manual'
setTimeout(() => root.classList.add('ready'), 6000) // never leave anyone behind the curtain
pointer((x, y) => stage?.point(x, y))
void mount(route)
