import { APPS, type App, type Lang } from '../content/apps'
import { LAST } from '../content/palette'
import { COPYRIGHT, EMAIL, FINALE, HERO, SOCIAL, UI } from '../content/site'
import { asset, href, type Route } from '../route'
import { arrow, esc, header, laptop, long, phone } from './parts'

/** A word set across the full measure. `data-fit` lines get their size from story.ts. */
const word = (a: App, l: Lang) => {
  const w = a.word[l]
  const latin = /^[A-Za-z]/.test(w)
  const drawn = !latin && a.stretch ? a.stretch : w
  return `<h2 class="word${latin ? '' : ' ar'}" data-fit aria-label="${w}"><span class="mask"><span class="fit" aria-hidden="true"${latin ? ' lang="en" dir="ltr"' : ''}>${drawn}</span></span></h2>`
}

const orb = (url: string, label: string, name: string, attrs: string) =>
  `<a class="orb" href="${url}" ${attrs} data-magnetic aria-label="${esc(name)}"><span class="orb-in"><b>${label}</b>${arrow}</span></a>`

function chapter(a: App, l: Lang): string {
  return `<section class="ch" id="${a.id}" data-ch="${a.chapter}" aria-label="${esc(a.name[l])}">
  <div class="pin"><div class="copy">
    ${word(a, l)}
    <p class="lede" data-in>${a.body[l]}</p>
    <ul class="points" data-in>${a.highlights
      .map((h) => `<li>${h.figure ? `<strong dir="ltr">${h.figure}</strong> ` : ''}<span>${h.text[l]}</span></li>`)
      .join('')}</ul>
    <div class="act${a.computer ? ' three' : a.android ? ' two' : ''}" data-in>
      ${orb(a.store, UI.appStore[l], `${a.name[l]}, ${UI.openStore[l]}`, 'rel="noopener"')}${a.android ? `<a class="orb" href="${asset(a.android)}" data-apk data-magnetic aria-label="${UI.getAndroid[l]}"><span class="orb-in"><b>${UI.android[l]}</b>${phone}</span></a>` : ''}${a.computer ? `<a class="orb" href="${href({ kind: 'computer', lang: l, app: a.id })}" data-nav data-magnetic aria-label="${UI.onComputer[l]}"><span class="orb-in"><b>${UI.computer[l]}</b>${laptop}</span></a>` : ''}
      <p class="official"${a.android ? ' aria-live="polite"' : ''}><b>${esc(a.name[l])}</b><span>${esc(a.subtitle[l])}</span><small>${a.devices[l]}</small></p>
    </div>
  </div></div>
</section>`
}

function finale(l: Lang): string {
  return `<section class="ch end" id="index" data-ch="${LAST}" aria-labelledby="end-title">
  <div class="endcopy">
    <h2 class="end-title" id="end-title">${FINALE.title[l]}</h2>
    <ul class="dir">${APPS.map(
      (a) => `<li style="--c:${a.accent}" data-hue="${a.chapter}">
      <img src="${asset(`icons/${a.id}.webp`)}" width="56" height="56" alt="" loading="lazy" decoding="async">
      <div class="dir-name"><h3${long(a.word[l])}><bdi>${a.word[l]}</bdi></h3><p>${a.essence[l]}</p></div>
      <a class="dir-ch" href="${href({ kind: 'home', lang: l, app: a.id })}" data-jump="${a.chapter}">${UI.backTo[l]}</a>
      <a class="dir-store" href="${a.store}" rel="noopener" data-magnetic aria-label="${esc(a.name[l])}, ${UI.openStore[l]}"><span>${UI.appStore[l]}</span>${arrow}</a>
    </li>`,
    ).join('')}</ul>
    <div class="maker">
      <p class="maker-id"><b>${FINALE.makerName[l]}</b><span>${FINALE.makerRole[l]}</span></p>
      <p class="maker-note">${FINALE.makerNote[l]}</p>
      <p class="maker-write"><a href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a>${
        SOCIAL.url ? `<a href="${SOCIAL.url}" rel="me noopener" dir="ltr" aria-label="X: ${SOCIAL.handle}">${SOCIAL.handle}</a>` : `<span dir="ltr">${SOCIAL.handle}</span>`
      }</p>
    </div>
    <footer class="foot">
      <span dir="ltr">${COPYRIGHT}</span>
      <nav aria-label="${UI.privacy[l]}, ${UI.support[l]}"><a href="${href({ kind: 'doc', lang: l, doc: 'privacy' })}" data-nav>${UI.privacy[l]}</a><a href="${href({ kind: 'doc', lang: l, doc: 'support' })}" data-nav>${UI.support[l]}</a></nav>
    </footer>
  </div>
</section>`
}

export const chapterNames = (l: Lang) => [UI.overture[l], ...APPS.map((a) => a.word[l]), UI.finale[l]]

export function home(r: Route): string {
  const l = r.lang
  const names = chapterNames(l)
  return `<a class="skip" href="#tanzeel" data-jump="1">${UI.skip[l]}</a>
${header(r)}
<nav class="rail" aria-label="${UI.chapters[l]}"><ol>${names
    .map((n, i) => `<li><a href="#${i === 0 ? 'studio' : i === LAST ? 'index' : APPS[i - 1]!.id}" data-jump="${i}"><span class="n" dir="ltr">0${i}</span><span class="t"><bdi>${n}</bdi></span></a></li>`)
    .join('')}</ol><i class="thumb"></i></nav>
<main class="story">
<section class="ch" id="studio" data-ch="0" aria-labelledby="hero-title">
  <img class="sig" src="${asset('signature.svg')}" width="648" height="314" alt="" loading="lazy">
  <div class="pin"><div class="copy hero">
    <h1 class="word lines${l === 'ar' ? ' ar' : ''}" id="hero-title">${HERO.lines[l].map((t) => `<span class="mask" data-fit><span class="rise"><span class="fit">${t}</span></span></span>`).join(' ')}</h1>
    <p class="lede" data-in>${esc(HERO.body[l])}</p>
    <div class="act" data-in>${orb('#tanzeel', HERO.cta[l], HERO.cta[l], 'data-jump="1"')}</div>
  </div></div>
</section>
${APPS.map((a) => chapter(a, l)).join('\n')}
${finale(l)}
</main>`
}
