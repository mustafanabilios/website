import { ALL_APPS, APPS, PAPER_APPS, hasChapter, type AppId, type Lang } from './content/apps'

export type DocKind = 'privacy' | 'support'
export interface Route {
  kind: 'home' | 'doc' | 'computer' | 'missing'
  lang: Lang
  /** On the home page: the chapter to open at. On a doc: the app it is about. */
  app?: AppId
  doc?: DocKind
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const isApp = (s: string | undefined): s is AppId => ALL_APPS.some((a) => a.id === s)
const isDoc = (s: string | undefined): s is DocKind => s === 'privacy' || s === 'support'

/** Site path ("/ar/barq/support") to route. The hosting base is not part of it. */
export function parse(path: string): Route {
  const parts = path.split(/[?#]/)[0]!.replace(/\.html$/, '').split('/').filter(Boolean)
  const lang: Lang = parts[0] === 'ar' ? 'ar' : 'en'
  if (lang === 'ar') parts.shift()
  const [a, b, ...rest] = parts
  if (rest.length === 0) {
    if (!a || a === 'index') return { kind: 'home', lang }
    if (isDoc(a) && !b) return { kind: 'doc', lang, doc: a }
    if (isApp(a) && !b) return hasChapter(a) ? { kind: 'home', lang, app: a } : { kind: 'doc', lang, app: a, doc: 'support' }
    if (isApp(a) && isDoc(b)) return { kind: 'doc', lang, app: a, doc: b }
    if (a === 'barq' && b === 'computer') return { kind: 'computer', lang, app: a }
  }
  return { kind: 'missing', lang }
}

/** Route to site path, without the hosting base. */
export function pathOf(r: Route): string {
  const parts: string[] = []
  if (r.lang === 'ar') parts.push('ar')
  if (r.app) parts.push(r.app)
  if (r.doc) parts.push(r.doc)
  if (r.kind === 'computer') parts.push('computer')
  return '/' + parts.join('/')
}

export const href = (r: Route) => BASE + pathOf(r)
export const asset = (p: string) => BASE + '/' + p
export const fromLocation = (pathname: string) => parse(pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname)

export const ALL_ROUTES: Route[] = (['en', 'ar'] as Lang[]).flatMap((lang) => [
  { kind: 'home', lang } as Route,
  { kind: 'doc', lang, doc: 'privacy' } as Route,
  { kind: 'doc', lang, doc: 'support' } as Route,
  { kind: 'computer', lang, app: 'barq' } as Route,
  ...APPS.flatMap((a): Route[] => [
    { kind: 'home', lang, app: a.id },
    { kind: 'doc', lang, app: a.id, doc: 'privacy' },
    { kind: 'doc', lang, app: a.id, doc: 'support' },
  ]),
  ...PAPER_APPS.flatMap((a): Route[] => [
    { kind: 'doc', lang, app: a.id, doc: 'privacy' },
    { kind: 'doc', lang, app: a.id, doc: 'support' },
  ]),
])
