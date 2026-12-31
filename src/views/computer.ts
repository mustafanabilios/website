import { appById } from '../content/apps'
import { COMPUTER } from '../content/computer'
import { SITE, UI } from '../content/site'
import { href, pathOf, type Route } from '../route'
import { foot, sections } from './doc'
import { arrow, esc, header } from './parts'

/** Barq on a computer: a box for the address the iPhone shows, and how it works. */
export function computer(r: Route): string {
  const l = r.lang
  const app = appById('barq')!
  const t = COMPUTER.ui
  const address = (SITE + pathOf(r)).replace('https://', '')
  return `${header(r)}<main class="doc computer" id="main" style="--accent:${app.accent}">
  <h1><bdi>${app.word[l]}</bdi> <span>${t.on[l]}</span></h1>
  <p class="intro">${COMPUTER[l].intro}</p>
  <form class="connect" data-connect novalidate>
    <label for="address">${t.label[l]}</label>
    <div><input id="address" name="address" type="text" dir="ltr" placeholder="barq.local/1234" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="address-note"><button type="submit">${t.go[l]}</button></div>
    <p id="address-note" role="status" data-wrong="${esc(t.wrong[l])}">${t.needs[l]}</p>
  </form>
  <p class="elsewhere">${t.phone[l]} <b dir="ltr">${address}</b><br>${t.needs[l]}</p>
  <article>${sections(COMPUTER[l])}</article>
  <p class="links"><a class="back" href="${app.store}" rel="noopener">${esc(app.name[l])}${arrow}</a>
  <a class="back" href="${href({ kind: 'doc', lang: l, app: 'barq', doc: 'support' })}" data-nav>${UI.support[l]}${arrow}</a>
  <a class="back" href="${href({ kind: 'doc', lang: l, app: 'barq', doc: 'privacy' })}" data-nav>${UI.privacy[l]}${arrow}</a>
  <a class="back" href="${href({ kind: 'home', lang: l, app: 'barq' })}" data-nav>${UI.backTo[l]}${arrow}</a></p>
  ${foot(l)}
</main>`
}

/** Opens the page the iPhone itself serves. That works in every browser, so nothing here has to talk to the iPhone. */
export function connect(form: HTMLFormElement) {
  const box = form.querySelector('input')!
  const m = /^(?:https?:\/\/)?([\w.-]+(?::\d+)?)\/(\d{4})\/?$/.exec(box.value.trim())
  if (m) { location.href = `http://${m[1]}/${m[2]}`; return }
  const note = form.querySelector<HTMLElement>('[data-wrong]')!
  note.textContent = note.dataset.wrong!
  box.setAttribute('aria-invalid', 'true')
  box.focus()
}
