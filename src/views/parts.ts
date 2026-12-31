import type { Lang } from '../content/apps'
import { UI } from '../content/site'
import { href, type Route } from '../route'

export const esc = (s: string) => s.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M14 6l6 6-6 6"/></svg>'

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

export const isAr = (l: Lang) => l === 'ar'
