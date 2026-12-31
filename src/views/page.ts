import { APPS, appById, chapterById, hasChapter } from '../content/apps'
import { META, SITE, UI } from '../content/site'
import { pathOf, type Route } from '../route'
import { COMPUTER } from '../content/computer'
import { computer } from './computer'
import { doc } from './doc'
import { home } from './home'
import { esc, other } from './parts'

export const render = (r: Route) => (r.kind === 'home' ? home(r) : r.kind === 'computer' ? computer(r) : doc(r))

export function meta(r: Route): { title: string; description: string } {
  const l = r.lang
  const app = r.app ? appById(r.app) : undefined
  if (r.kind === 'missing') return { title: l === 'ar' ? 'صفحة غير موجودة | مصطفى نبيل' : 'Page not found | Mustafa Nabil', description: META.home.description[l] }
  if (r.kind === 'computer') return { title: COMPUTER.ui.title[l], description: COMPUTER.ui.description[l] }
  if (r.kind === 'doc' && !app) return { title: META[r.doc!].title[l], description: META[r.doc!].description[l] }
  if (r.kind === 'doc' && app) return { title: `${app.word[l]}: ${UI[r.doc!][l]} | ${UI.mark[l]}`, description: `${app.name[l]}. ${UI[r.doc!][l]}. ${app.essence[l]}` }
  const chapter = r.app ? chapterById(r.app) : undefined
  if (chapter) return { title: `${chapter.name[l]} | ${UI.mark[l]}`, description: `${chapter.subtitle[l]}. ${chapter.body[l]}` }
  return { title: META.home.title[l], description: META.home.description[l] }
}

/** Everything in <head> that depends on the page. Used when the static files are written. */
export function head(r: Route): string {
  const m = meta(r)
  const url = SITE + (pathOf(r) === '/' ? '/' : pathOf(r))
  const alt = SITE + pathOf(other(r))
  const image = `${SITE}/og/${r.app && hasChapter(r.app) ? r.app : 'studio'}.jpg`
  const app = r.kind === 'home' && r.app ? chapterById(r.app) : undefined
  const ld = app
    ? {
        '@context': 'https://schema.org',
        '@type': 'MobileApplication',
        name: app.name[r.lang],
        description: app.body[r.lang],
        operatingSystem: 'iOS',
        installUrl: app.store,
        url,
        author: { '@type': 'Person', name: 'Mustafa Nabil', url: SITE },
      }
    : r.kind === 'home'
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Mustafa Nabil',
          url: SITE,
          inLanguage: r.lang,
          author: { '@type': 'Person', name: 'Mustafa Nabil', jobTitle: 'Physician and independent iOS developer' },
          hasPart: APPS.map((a) => ({ '@type': 'MobileApplication', name: a.name[r.lang], operatingSystem: 'iOS', installUrl: a.store })),
        }
      : null
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}">`,
    ...(r.kind === 'missing'
      ? ['<meta name="robots" content="noindex">']
      : [
          `<link rel="canonical" href="${url}">`,
          `<link rel="alternate" hreflang="${r.lang}" href="${url}">`,
          `<link rel="alternate" hreflang="${r.lang === 'en' ? 'ar' : 'en'}" href="${alt}">`,
          `<link rel="alternate" hreflang="x-default" href="${r.lang === 'en' ? url : alt}">`,
        ]),
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Mustafa Nabil">`,
    `<meta property="og:title" content="${esc(m.title)}">`,
    `<meta property="og:description" content="${esc(m.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    `<meta property="og:locale" content="${r.lang === 'ar' ? 'ar_AR' : 'en_US'}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...(ld ? [`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ')
}
