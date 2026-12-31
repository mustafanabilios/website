import type { Lang } from '../content/apps'
import { UI } from '../content/site'
import { href, type Route } from '../route'

export const esc = (s: string) => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M14 6l6 6-6 6"/></svg>'

/** A phone taking something in: the Android build. */
export const phone = '<svg class="phone" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M12 7v7.4M8.9 11.5l3.1 3.1 3.1-3.1M10.4 18.4h3.2"/></svg>'

/** A laptop: the page for computers. */
export const laptop = '<svg class="phone" viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="10.5" rx="1.8"/><path d="M2 18.8h20"/></svg>'

/** The other language's version of the same place. */
export const other = (r: Route): Route => ({ ...r, lang: r.lang === 'en' ? 'ar' : 'en' })

export function header(r: Route): string {
  const l = r.lang
  const o = other(r)
  return `<header class="bar">
  <a class="mark" href="${href({ kind: 'home', lang: l })}" data-nav>${UI.mark[l]}</a>
  <div class="tools">
    <a class="lang" href="${href(o)}" hreflang="${o.lang}" lang="${o.lang}" data-lang aria-label="${l === 'en' ? 'التبديل إلى العربية' : 'Switch to English'}"><span${l === 'en' ? ' class="on"' : ''}>EN</span><i></i><span${l === 'ar' ? ' class="on"' : ''}>العربية</span></a>
    <button class="menu" type="button" data-index aria-haspopup="dialog"><span>${UI.index[l]}</span><i></i></button>
  </div>
</header>`
}

/** A name too long for the usual size gets its own. */
export const long = (name: string) => (name.length > 10 ? ' class="long"' : '')

export const isAr = (l: Lang) => l === 'ar'
