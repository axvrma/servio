# Servio desktop refresh

The desktop app now uses the website's original Servio wordmark and terminal/lifecycle mark, charcoal backgrounds, restrained sage and mint accents, thin borders, Geist typography, and JetBrains Mono output. Fonts are local assets with their licenses in assets/fonts; the app no longer fetches Google Fonts.

## Experience

- A persistent workspace sidebar, clear process counts, search across names/commands/directories, and status filters.
- Responsive process cards with real lifecycle state, uptime, recovery switches, and explicit start, stop/cancel, restart, output, edit, and remove actions.
- Pointer reordering works across the visual grid. Focus a reorder handle and use arrow keys for keyboard reordering. Filtering disables reordering until the full order is visible.
- Inline captured output and a dedicated output workspace; separate native log windows use the same theme and support search, stdout/stderr filtering, autoscroll, clipboard feedback, and clear.
- An empty workspace, loading/error states, editable process configuration, removal confirmation, recovery settings, and About view all follow the same visual system.
- Cmd/Ctrl+N adds a process; Cmd/Ctrl+F focuses process search. Dialogs preserve MUI keyboard/focus behavior. Motion respects reduced-motion preferences.
- Real native icon assets are regenerated consistently as PNG, ICO, ICNS, macOS template tray PNGs, and SVG. The DMG background follows the same branding.

## Reliability and implementation

The UI uses Electron IPC and actual lifecycle events. It does not contain website simulation data or hardcoded running processes. A single local clock computes uptime from main-process timestamps rather than polling IPC for each process every second.

The main process now exposes request/response configuration reads for reliable startup, validated process edits with atomic rename behavior, and an auto-restart setting that can be changed while running. A rename retains captured output and closes any stale output window for the old alias. Duplicate names, reserved object-property names, missing originals, empty fields, and edits of active processes are rejected. The form remains open with the returned error when a save fails.

Process controls guard concurrent requests and surface IPC errors. Reordering rolls back if persistence fails. Configuration deletion requires confirmation. Automatic-restart switches apply to future failures; Stop cancels a restart already scheduled. Retry and tray behavior is preserved. Quit now waits for asynchronous process-tree cleanup before exiting Electron, fixing orphaned commands that could survive the previous shutdown handler.

Output entries have stable monotonic IDs. Initial log snapshots are reconciled with events received during loading, so legitimate identical lines are retained and overlapping entries do not appear twice. Output remains bounded to the most recent 1,000 lines. Separate terminal rendering is batched with requestAnimationFrame and cleans up callbacks/subscriptions on unload.

## Runtime and build

Use **Node.js 24** (`nvm use` from the repository root). The desktop runtime was upgraded from Electron 26 to **Electron 45.2.1**, with **Electron Forge 8** and compatible dependency updates. Electron recommends keeping the shipped framework current: https://www.electronjs.org/docs/latest/tutorial/security

Renderer windows explicitly use context isolation and sandboxing, block unrequested navigation/popups, and load local scripts/fonts under a Content Security Policy. The source link goes through an allowlisted external-browser IPC handler. Existing PostHog behavior remains; this change does not claim that the desktop app is telemetry-free.

```bash
nvm use
npm ci
npm start
npm test
npm run build:renderer
npm run test:ui
npm run test:package
npm run package
npm run make
```

Package/Make now compile the current renderer before packaging, avoiding stale bundles. Build runs Make once instead of packaging twice. Marketing sources, tests, screenshots, reports, build scripts, old output artifacts, and environment files are excluded from the desktop package. The renderer dependencies are bundled by Webpack and the main/preload require only Electron and Node built-ins, so node_modules is excluded as well. The package check asserts this assumption against the shipped sources. Canvas is used only for asset generation and is a development dependency.

`npm run icons` regenerates all desktop branding assets; the ICNS step requires macOS iconutil. The generated assets are checked in so other platforms do not need to regenerate them to run the app.

## Verification

The Node suite exercises lifecycle sequencing/cancellation and the new configuration validation, rename, recovery toggle, log IDs, deadlines, and external-link validation. Playwright launches the **real Electron app**, using disposable configuration/project directories and actual harmless local fixture processes. The harness disables login-item changes, OS notifications, and outbound HTTP traffic. It does not touch your saved configuration.

Desktop browser coverage includes real start/stop/restart and bulk controls, error recovery and cancellation, persistence, duplicate rejection, creation/removal confirmation, search/filters, pointer/keyboard reordering, native output windows, stderr filtering, clipboard and clear, tray focus, minimum window size, reduced motion, and WCAG checks for workspace/forms.

Actual app screenshots from the fixture workspace are in screenshots/. Matching optimized JPEGs are used in the website's product showcase; they replace the earlier conceptual light-theme illustration. They depict illustrative configured projects running in the actual app.

The supported-platform packaging and audit results are recorded in DESKTOP_VERIFICATION.md. Windows/Linux distribution builds, code signing, notarization, and real OS notification presentation require their respective platform/release checks. Nothing has been published or released.
