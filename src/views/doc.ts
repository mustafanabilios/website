import { ALL_APPS, appById, hasChapter, type Lang } from '../content/apps'
import { PRIVACY, SUPPORT, type Doc } from '../content/docs'
import { COPYRIGHT, EMAIL, UI } from '../content/site'
import { asset, href, type DocKind, type Route } from '../route'
import { arrow, esc, header } from './parts'

const COPY = {
  privacyHub: { en: 'One rule for every app: what is yours stays yours.', ar: 'قاعدة واحدة لكل التطبيقات: ما هو لك يبقى لك.' },
  supportHub: { en: 'Pick your app, or write to the person who made it.', ar: 'اختر تطبيقك، أو راسل من صنعه.' },
  helpful: { en: 'It helps to say which app and version, which iPhone and iOS, and what you expected to happen.', ar: 'يساعدنا أن تذكر التطبيق وإصداره، ونوع جهازك ونظامه، وما كنت تتوقع حدوثه.' },
  question: { en: 'Questions about this policy?', ar: 'لديك سؤال عن هذه السياسة؟' },
  stuck: { en: 'Still stuck?', ar: 'لم تجد الجواب؟' },
  lostTitle: { en: 'This page isn’t here.', ar: 'هذه الصفحة غير موجودة.' },
  lostBody: { en: 'The address may have changed. The five apps are all on the first page.', ar: 'ربما تغيّر العنوان. ستجد التطبيقات الخمسة كلها في الصفحة الأولى.' },
  other: { en: 'Also for', ar: 'وأيضًا' },
} satisfies Record<string, Record<Lang, string>>

export const sections = (d: Doc) =>
  d.sections
    .map((s) => `<section><h2>${s.h}</h2>${(s.p ?? []).map((p) => `<p>${p}</p>`).join('')}${s.li ? `<ul>${s.li.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}</section>`)
    .join('')

const mail = () => `<a class="mail" href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a>`

function picker(l: Lang, doc: DocKind, current?: string): string {
  return `<nav class="picker" aria-label="${UI[doc][l]}">${ALL_APPS.map(
    (a) => `<a href="${href({ kind: 'doc', lang: l, app: a.id, doc })}" data-nav style="--c:${a.accent}"${a.id === current ? ' aria-current="page"' : ''}><img src="${asset(`icons/${a.id}.webp`)}" width="44" height="44" alt=""><bdi>${a.word[l]}</bdi></a>`,
  ).join('')}</nav>`
}

export const foot = (l: Lang) => `<footer class="foot"><span dir="ltr">${COPYRIGHT}</span><nav aria-label="${UI.privacy[l]}, ${UI.support[l]}"><a href="${href({ kind: 'doc', lang: l, doc: 'privacy' })}" data-nav>${UI.privacy[l]}</a><a href="${href({ kind: 'doc', lang: l, doc: 'support' })}" data-nav>${UI.support[l]}</a></nav></footer>`

export function doc(r: Route): string {
  const l = r.lang
  if (r.kind === 'missing') {
    return `${header(r)}<main class="doc" id="main"><h1>${COPY.lostTitle[l]}</h1><p class="intro">${COPY.lostBody[l]}</p><p><a class="back" href="${href({ kind: 'home', lang: l })}" data-nav>${UI.home[l]}${arrow}</a></p>${foot(l)}</main>`
  }
  const kind = r.doc!
  const app = r.app ? appById(r.app) : undefined
  if (!app) {
    const site = PRIVACY.site[l]
    return `${header(r)}<main class="doc" id="main">
  <h1>${UI[kind][l]}</h1>
  <p class="intro">${COPY[kind === 'privacy' ? 'privacyHub' : 'supportHub'][l]}</p>
  ${picker(l, kind)}
  <article>${
    kind === 'privacy'
      ? `<p>${site.intro}</p>${sections(site)}<section><h2>${COPY.question[l]}</h2><p>${mail()}</p></section>`
      : `<section><h2>${UI.write[l]} ${l === 'ar' ? 'مصطفى' : 'Mustafa'}</h2><p>${mail()}</p><p>${COPY.helpful[l]}</p></section>`
  }</article>
  ${foot(l)}
</main>`
  }
  const d = (kind === 'privacy' ? PRIVACY : SUPPORT)[app.id][l]
  const alt: DocKind = kind === 'privacy' ? 'support' : 'privacy'
  return `${header(r)}<main class="doc" id="main" style="--accent:${app.accent}">
  <h1${app.word[l].length > 10 ? ' class="long"' : ''}><bdi>${app.word[l]}</bdi> <span>${UI[kind][l]}</span></h1>
  ${d.updated ? `<p class="date">${UI.updated[l]}: ${d.updated}</p>` : ''}
  <p class="intro">${d.intro}</p>
  <article>${sections(d)}
    <section class="ask"><h2>${COPY[kind === 'privacy' ? 'question' : 'stuck'][l]}</h2><p>${mail()}</p>${kind === 'support' ? `<p>${COPY.helpful[l]}</p>` : ''}</section>
  </article>
  <p class="links"><a class="back" href="${app.store}" rel="noopener">${esc(app.name[l])}${arrow}</a>${app.android ? `
  <a class="back" href="${asset(app.android)}">${UI.getAndroid[l]}${arrow}</a>` : ''}${app.computer ? `
  <a class="back" href="${href({ kind: 'computer', lang: l, app: app.id })}" data-nav>${UI.onComputer[l]}${arrow}</a>` : ''}
  <a class="back" href="${href({ kind: 'doc', lang: l, app: app.id, doc: alt })}" data-nav>${UI[alt][l]}${arrow}</a>
  ${hasChapter(app.id) ? `<a class="back" href="${href({ kind: 'home', lang: l, app: app.id })}" data-nav>${UI.backTo[l]}${arrow}</a>` : ''}</p>
  ${picker(l, kind, app.id)}
  ${foot(l)}
</main>`
}
