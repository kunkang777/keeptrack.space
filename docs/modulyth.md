# Modulyth Satellite Tracker

This fork builds KeepTrack as the **Satellite Tracker** on
[modulyth.com](https://modulyth.com/satellite-tracker). Modulyth shows it in an
iframe; the tracker itself is served from `https://tracker.modulyth.com`.

Everything specific to this deployment lives outside `src/`, so upstream
updates merge cleanly:

| Path | What it does |
| --- | --- |
| `configs/modulyth/profile.env` | Open-source build (`IS_PRO=false`), no `plugins-pro` needed |
| `configs/modulyth/settingsOverride.js` | No ads, no Google Analytics, no login gate; stops error reports from opening issues upstream |
| `configs/modulyth/style.css`, `loading-screen.css` | Modulyth blue in place of the red accent |
| `configs/modulyth/logo.png`, `favicon.ico` | Splash wordmark ("powered by KeepTrack") and tab icon |
| `configs/modulyth/brand/` | Mirrors `dist/`: replaces KeepTrack's PWA icons and mobile menu-bar logo |
| `configs/modulyth/finalize-dist.mjs` | Post-build: page title and metadata, PWA manifest, icons, `_headers` |
| `configs/modulyth/_headers` | Cloudflare headers; only modulyth.com may embed the tracker |
| `.github/workflows/deploy-modulyth.yml` | Builds on every push to `main` and deploys to Cloudflare Pages |

## Build locally

Needs Node 24 and pnpm 10.

```bash
pnpm install
pnpm run build:modulyth
```

The output is in `dist/`. To try it inside Modulyth, serve `dist/` (for example
`python3 -m http.server 8080 -d dist`) and build Modulyth with
`NEXT_PUBLIC_SATELLITE_TRACKER_URL=http://localhost:8080`.

Without an API key the live catalog cannot load; add `?offline` to the URL to
use the snapshot in `public/tle/`.

## One-time setup

1. **API key.** Get a free key at [keeptrack.space](https://keeptrack.space). The
   build embeds it in the page, which is how KeepTrack is designed to work.
2. **Cloudflare Pages project.** Create a project named `modulyth-tracker` for
   direct uploads (not Git-connected), with production branch `main`:

   ```bash
   npx wrangler pages project create modulyth-tracker --production-branch=main
   ```

   Then add the custom domain `tracker.modulyth.com` to it.
3. **GitHub secrets** on this repository (Settings → Secrets and variables →
   Actions): `KEEPTRACK_API_KEY`, `CLOUDFLARE_API_TOKEN` (with the
   *Cloudflare Pages: Edit* permission) and `CLOUDFLARE_ACCOUNT_ID`.
4. **Enable Actions** on the fork if GitHub has them turned off. The upstream
   release job skips itself outside `thkruz/keeptrack.space`.

## Licence and naming

KeepTrack is AGPL-3.0: anyone using the tracker must be able to get this source.
Modulyth's tracker page links here, and the in-app GitHub button links upstream.

KeepTrack's trademark terms allow "powered by KeepTrack" but not KeepTrack as a
product name, which is why the build renames the page to
"Satellite Tracker | Modulyth" and keeps KeepTrack's copyright notice and logo
credit.

## Updating from upstream

```bash
git remote add upstream https://github.com/thkruz/keeptrack.space.git
git fetch upstream
git merge upstream/main
pnpm install && pnpm run build:modulyth
```

If upstream changes `public/index.html`, `finalize-dist.mjs` fails the build with
a message naming the tag it could not find; update its pattern to match.
