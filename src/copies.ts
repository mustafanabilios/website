import { APK } from './content/site'
import type { Lang } from './content/apps'

/** GitHub counts every barq.apk it gives out, so nothing is stored here. Asked only after a press. */
const RELEASES = 'https://api.github.com/repos/mustafanabilios/Barq/releases?per_page=100&page='

interface Release { prerelease: boolean; assets: { name: string; download_count: number }[] }

/** Copies of the released versions so far. Pre-releases are his own test builds and stay out of it. */
async function given(): Promise<number> {
  let sum = 0
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(RELEASES + page, { credentials: 'omit', referrerPolicy: 'no-referrer' })
    if (!r.ok) throw new Error(`GitHub answered ${r.status}`)
    const list = (await r.json()) as Release[]
    for (const v of list) if (!v.prerelease) for (const a of v.assets) if (a.name === 'barq.apk') sum += a.download_count
    if (list.length < 100) break
  }
  return sum
}

/** The button was pressed: the lines beside it say what to do with the file, then which copy it is. */
export async function copyNumber(caption: HTMLElement, l: Lang) {
  caption.style.minHeight = `${caption.offsetHeight}px` // the page must not move under the finger
  const say = (title: string) => {
    caption.innerHTML = `<b>${title}</b><small>${APK.open[l]}</small>`
    caption.classList.remove('fresh')
    void caption.offsetWidth // starts the entrance again
    caption.classList.add('fresh')
  }
  say(APK.coming[l])
  // the file leaves at the same moment, and a browser may drop this request for it: ask once more
  const n = await given().catch(() => new Promise<void>((r) => setTimeout(r, 2500)).then(given)).catch(() => null)
  if (n !== null && caption.isConnected) say(APK.copy[l].replace('$', `<bdi class="nth">${(n + 1).toLocaleString('en')}</bdi>`))
}
