# Servio website

A standalone static marketing site for the Servio desktop process manager. React, TypeScript, Vite, Tailwind CSS, Motion, and Lucide. It does not load Electron, use the desktop preload bridge, or run commands on the visitor's machine.

## Run locally

Use **Node.js 24** (see `.nvmrc`):

```bash
cd website
nvm use
npm ci
npm run dev
```

Open the local URL printed by Vite. The Electron application still uses its original commands from the repository root. Website dependencies and build output are separate.

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
npx playwright install chromium
npm run test:e2e
```

`npm run check` runs TypeScript, ESLint, the unit tests, and the production build. Browser tests run separately. Test clocks are paused and advanced explicitly; no real waiting is needed for the recovery countdown. `dist/` contains the complete deployable static website.

## Project structure

```text
website/
  public/                    favicon, robots source, 1200×630 social image
  src/
    assets/                  original dark/light SVG wordmarks
    components/
      layout/                responsive navigation
      hero/                  headline and entry motion
      process-demo/          interactive desktop frame and process cards
      terminal/              filtering, scroll, clear, and copy
      features/              features, recovery story, steps, use cases,
                             desktop illustration, architecture, installation
      ui/                    branding, reveal, clipboard controls
    data/                    verified repository/release destinations
    hooks/                   one cleaned-up simulation interval
    lib/                     explicit lifecycle reducer and unit tests
    styles/                  tokens, responsive layouts, reduced motion
    App.tsx / main.tsx
  tests/site.spec.ts         browser interactions and responsive checks
  scripts/                   social image generation and optional audits
  ../netlify.toml            repository-level build, cache and security headers
  AUDIT.md                   product claims and source evidence
```

## Demo behavior

Four example processes are held only in React memory. One 250 ms clock advances a pure reducer; each process records its state, scheduled deadline, uptime, recovery origin, and attempt window. No individual timeout callbacks can survive Stop or Reset. The interval is cleared on unmount.

- Start/Stop/Restart and bulk operations update the same state and event log.
- Crash shows Error, a clearly labeled in-page demo notification, a scheduled countdown, and recovery. With recovery disabled, it stays in Error until manually started.
- The illustrative delay defaults to 3 seconds. Quick choices are below the demo; the Settings panel accepts integers from 0–3600. The desktop app's actual default is 5 seconds.
- Automatic attempts are capped at five in a 60-second window. A manual start resets the demo's retry counter.
- Uptime accumulates only while running and resets on restart. Logs are capped at 180 entries globally; selecting a process filters its output. Clear affects the selected output, or all output from the All tab.
- The recovery story uses the same state as the dashboard. Replay explicitly prepares the API process before simulating a failure.
- Nothing is persisted. The website adds no analytics, third-party fonts, trackers, or network telemetry.

The desktop showcase now uses **actual screenshots from the redesigned Electron app**, captured with illustrative local fixture projects. The browser-based interactive marketing demo remains explicitly labeled as simulated.

## Netlify preparation — no deployment performed

The repository-root **`netlify.toml`** selects this website independently of Netlify's initial framework detection. It sets the base directory to `website`, so dependency installation uses `website/package-lock.json` and the build runs inside this directory. The root package builds the Electron desktop app and must not be used for website hosting. The config sets:

| Setting | Value |
| --- | --- |
| Base (relative to repository root) | `website` |
| Build command | `npm run build` |
| Publish (relative to base) | `dist` |
| Node | `24` |
| Dependencies | `npm ci` equivalent from website/package-lock.json; dev tools included |

The resolved publish path is **`website/dist` relative to the repository root**. Keep `publish = "dist"` in TOML because Netlify resolves it relative to `base = "website"`; using `website/dist` there would incorrectly resolve to `website/website/dist`.

For an existing Netlify project, clear any stale **Package directory** override (it can be blank), keep the repository as the project root, and let the root TOML supply the build settings. Commit and push the configuration change to the project's connected branch, then trigger a new deploy. An existing deployment does not change when local files change. In the deploy log, confirm the base is `website`, the command is `npm run build`, and the publish directory ends in `/website/dist`. The deploy file browser must show `index.html` at the publish root and the `assets/` directory beside it.

A manual drag-and-drop deploy must upload **the contents of `website/dist` after building**, rather than the repository or the `website` source directory. Netlify does not run a build for a manual file upload.

Only static website files are published. Electron is not hosted or executed. There are no API routes, server functions, auth, or databases. Hash navigation needs no SPA fallback; unknown paths correctly remain 404s.

Set **`VITE_SITE_URL`** to the final HTTPS production origin, e.g. your assigned Netlify URL or chosen custom domain. If omitted on Netlify, its `URL` environment variable supplies the production origin. Locally, no production domain is assumed. The build generates the canonical link, absolute social image URLs, `og:url`, robots sitemap link, and `sitemap.xml` from this value. Without a configured origin the local build intentionally omits a canonical and produces an empty sitemap rather than inventing a domain.

The CSP allows only local scripts, fonts, images, and connections; inline styles support Motion. Security headers and immutable caching for fingerprinted assets are configured in TOML. Fonts are bundled locally, using only Latin variable font files. This site contains no secrets or visitor collection.

Before an approved deployment, run `npm run check` and `npm run test:e2e`. Actual Netlify install, headers, HTTPS behavior, custom-domain resolution, and deployed Lighthouse scores must be verified after deployment; local tests do not claim to verify an external deployment.

Netlify's reference: https://docs.netlify.com/build/configure-builds/file-based-configuration/

## Branding and optional audits

- `src/assets/logo-dark.svg` and `logo-light.svg`: original wordmarks.
- `public/favicon.svg`: original terminal/lifecycle symbol.
- `public/og-image.png`: original 1200×630 product share image, rendered from the simulated UI.
- To regenerate the social image, start the dev server, then `npm run social` (defaults to port 5173; pass a URL as the next argument for a different port).
- To reproduce the optional accessibility and mobile Lighthouse audits, run a production preview on port 4174 (`npm run preview -- --port 4174`) then `npm run audit:site`. Reports go into ignored `reports/`. You can pass a different preview URL after `--`.
- Lighthouse scores are local lab measurements, not guarantees. Browser automation is run with Chromium; Firefox, Safari, assistive technology, and real touch-device reviews remain manual checks.
- A security override moves the lint toolchain's transitive `minimatch` dependency to its patched v11 release. Lint and tests validate compatibility. Audit tooling uses Lighthouse 13.5 to avoid a vulnerable newer transitive dependency.

See `VERIFICATION.md` for the measured results. Existing desktop telemetry is documented in `AUDIT.md`; the desktop app is not advertised as telemetry-free.
