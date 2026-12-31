import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { ALL_ROUTES, pathOf, type Route } from './route'
import { SITE } from './content/site'
import { head, render } from './views/page'
import { other } from './views/parts'

/** Writes every page as its own file, so links, search engines and App Review work before any script runs. */
const dist = 'dist'
const shell = readFileSync(join(dist, 'index.html'), 'utf8')

const page = (r: Route, key: string) =>
  shell
    .replace('<html lang="en" dir="ltr">', `<html lang="${r.lang}" dir="${r.lang === 'ar' ? 'rtl' : 'ltr'}"${r.kind === 'home' ? '' : ' class="paper"'}>`)
    .replace('<!--head-->', () => head(r))
    .replace('<div id="app"><!--app--></div>', () => `<div id="app" data-r="${key}">${render(r)}</div>`)

const write = (file: string, text: string) => {
  mkdirSync(dirname(join(dist, file)), { recursive: true })
  writeFileSync(join(dist, file), text)
}

for (const r of ALL_ROUTES) {
  const p = pathOf(r)
  write(p === '/' ? 'index.html' : `${p.slice(1)}.html`, page(r, p))
}
write('404.html', page({ kind: 'missing', lang: 'en' }, '404'))

const url = (r: Route) => SITE + pathOf(r)
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${ALL_ROUTES.map(
    (r) => `  <url><loc>${url(r)}</loc><xhtml:link rel="alternate" hreflang="${r.lang}" href="${url(r)}"/><xhtml:link rel="alternate" hreflang="${other(r).lang}" href="${url(other(r))}"/></url>`,
  ).join('\n')}\n</urlset>\n`,
)
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`${ALL_ROUTES.length + 1} pages written`)
