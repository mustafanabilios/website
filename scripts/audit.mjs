// Checks the built pages against the rules this site must never break. Fails the build if one is.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const base = (process.env.SITE_BASE ?? '/').replace(/\/$/, '')
const fail = []
const files = []
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p) })
walk(dist)
const pages = files.filter((f) => f.endsWith('.html'))
const bare = (s) => s.normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640]/g, '') // without vowel marks and stretching

// 1. Words that must not appear. They are kept off the whole site, not only off one app's section.
const words = [/down[\s-]?load/i, /تنزيل/, /تحميل/, /air\s?drop/i]
for (const p of pages) {
  const text = bare(readFileSync(p, 'utf8'))
  for (const w of words) if (w.test(text)) fail.push(`${p}: has ${w}`)
}

// 2. Each App Store address, exactly, on the home page and on the app's own pages.
const ids = { tanzeel: '6840929992', barq: '6846672956', merula: '6853835989', rafe: '6821346711', babymeter: '6804593309' }
const paper = { justsummarize: '6758664118' } // privacy and support pages only
const known = new Set([...Object.values(ids), ...Object.values(paper)])
for (const p of pages) for (const [, id] of readFileSync(p, 'utf8').matchAll(/apps\.apple\.com\/app\/id(\d+)/g)) if (!known.has(id)) fail.push(`${p}: unknown App Store id ${id}`)
for (const lang of ['', 'ar/'])
  for (const [app, id] of Object.entries(ids)) {
    const home = readFileSync(join(dist, lang ? 'ar.html' : 'index.html'), 'utf8')
    const section = home.match(new RegExp(`<section class="ch" id="${app}"[\\s\\S]*?</section>`))?.[0] ?? ''
    if (!section.includes(`https://apps.apple.com/app/id${id}"`)) fail.push(`${lang}home: ${app} does not link to id${id}`)
    if (app === 'barq' && !section.includes(`${base}/${lang}barq/computer"`)) fail.push(`${lang}home: Barq does not link to its computer page`)
    for (const kind of ['', '/privacy', '/support']) if (!existsSync(join(dist, `${lang}${app}${kind}.html`))) fail.push(`missing page /${lang}${app}${kind}`)
  }

for (const lang of ['', 'ar/'])
  for (const [app, id] of Object.entries(paper))
    for (const kind of ['privacy', 'support']) {
      const file = join(dist, `${lang}${app}/${kind}.html`)
      if (!existsSync(file)) fail.push(`missing page /${lang}${app}/${kind}`)
      else if (!readFileSync(file, 'utf8').includes(`https://apps.apple.com/app/id${id}"`)) fail.push(`${file}: does not link to id${id}`)
    }

// 3. Every internal link leads somewhere, and nothing loads from another host.
const sent = new Set((existsSync(join(dist, '_redirects')) ? readFileSync(join(dist, '_redirects'), 'utf8') : '').split('\n').filter((l) => l.startsWith('/')).map((l) => l.split(/\s+/)[0]))
for (const p of pages) {
  const html = readFileSync(p, 'utf8')
  for (const [, tag, url] of html.matchAll(/<(a|img|link|script)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    if (/^(mailto:|data:|#)/.test(url)) continue
    if (/^https?:/.test(url)) { if (tag === 'img' || tag === 'script') fail.push(`${p}: loads ${url}`); continue }
    const path = url.slice(base.length).split(/[?#]/)[0]
    const file = path === '/' || path === '' ? 'index.html' : path.slice(1)
    if (sent.has(path)) continue
    if (!existsSync(join(dist, file)) && !existsSync(join(dist, `${file}.html`))) fail.push(`${p}: dead link ${url}`)
  }
}
for (const f of ['CNAME', '404.html', 'sitemap.xml', 'robots.txt']) if (!existsSync(join(dist, f))) fail.push(`missing ${f}`)

if (fail.length) { console.error(`Audit failed:\n- ${[...new Set(fail)].join('\n- ')}`); process.exit(1) }
console.log(`Audit passed: ${pages.length} pages, no banned words, ${known.size} App Store links, no dead links`)
