# mustafanabil.app

The studio site for six iOS apps by Mustafa Nabil: Tanzeel, Barq, Merula, Rafe, BabyMeter and JustSummarize. English and Arabic, one scroll, eight 3D chapters drawn entirely in code.

```
npm install
npm run dev      # work on it
npm run build    # type check, build, write all pages into dist, then audit them
```

## Put it online

Live at https://mnapp.pages.dev. Every push to `main` goes there by itself.

When `mustafanabil.app` is registered: add it in Cloudflare under the project's Custom domains, then set `SITE` in `src/content/site.ts` to it.

**Cloudflare Pages:** Workers & Pages > Create > Pages > Connect to Git > this repository. Build command `npm run build`, output directory `dist`. Then Custom domains > `mustafanabil.app`.

**GitHub Pages:** Settings > Pages > Source > GitHub Actions, then Actions > Site > Run workflow.

## Addresses for App Store Connect

| | Marketing | Support | Privacy |
| --- | --- | --- | --- |
| Tanzeel | `/tanzeel` | `/tanzeel/support` | `/tanzeel/privacy` |
| Barq | `/barq` | `/barq/support` | `/barq/privacy` |
| Merula | `/merula` | `/merula/support` | `/merula/privacy` |
| Rafe | `/rafe` | `/rafe/support` | `/rafe/privacy` |
| BabyMeter | `/babymeter` | `/babymeter/support` | `/babymeter/privacy` |
| JustSummarize | `/justsummarize` | `/justsummarize/support` | `/justsummarize/privacy` |

Barq also has `/barq/computer` (the box for the iPhone's address) and `/barq/connect`.

`/barq/connect` is the transfer page itself, for browsers that may save straight into a folder. It belongs to the app: don't edit `public/barq/connect.*` here. Change `web/page.html` in the Barq repository and run `python3 scripts/page.py site <this folder>` there. The iPhone answers this address only, so moving the site to another domain needs a Barq update first (`trustedOrigins` in `WebServer.swift`).

Put `/ar` in front for the Arabic page. `/support` and `/privacy` cover every app and the site itself.

## Barq for Android

`/barq/android` sends people straight to `barq.apk` in the newest release of the Barq repository. Nothing to update here when a new version comes out. The rule is in `public/_redirects`, so it works on Cloudflare only.

After a press, the lines beside the button say which copy it is. The number comes from GitHub, which counts every `barq.apk` it gives out: the sum over released versions, plus one. Pre-releases are left out. The code is `src/copies.ts`, and nothing is stored on this site.

## Where things are

| File | What |
| --- | --- |
| `src/content/apps.ts` | Names, links, copy and highlights of each app, in both languages |
| `src/content/docs.ts` | Privacy and support texts |
| `src/content/site.ts` | Hero, studio index, email, social handle |
| `src/content/signature.ts` | His signature as pen strokes, in writing order. `public/signature.svg` is the same drawing as a file |
| `src/content/palette.ts` | The light and colours of each chapter |
| `src/gl/` | The 3D: one file per sculpture, plus dust, backdrop, glass, light and bloom |
| `src/story.ts` | Scroll to chapter position, headline fitting, page tint |
| `scripts/audit.mjs` | The rules below. The build fails if one is broken |

## Rules the build enforces

- The words App Review refused for Tanzeel, in English and Arabic, appear nowhere on the site. Neither does the name of Apple's own transfer feature.
- Each App Store link is one of the known IDs, on the right app.
- No dead internal links, and nothing loads from another host.

## Performance

Sharpness is capped at 2x and steps down by itself on a phone that falls behind. Phones get fewer particles. With Reduce Motion on, chapters cut instead of morphing and nothing drifts. Without WebGL the page still works, over a plain glow.
