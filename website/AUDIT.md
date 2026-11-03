# Product/source audit

Audited the local checkout at commit `2008846` (`added restart functionality`) before implementation. The website is a separate package; desktop application sources and build configuration remain unchanged.

| Claim | Evidence |
| --- | --- |
| Electron/React/Material UI/Forge/Webpack | Root package.json, forge.config.js, webpack.config.js, src/renderer/renderer.js |
| Multiple aliases, directories, and commands | Configuration load/save and startProcess in src/main/main.js; process editor in renderer.js |
| Start/Stop/Restart; bulk actions | startProcess, requestProcessStop, restartProcess; tray and renderer action handlers |
| Manual restart sequencing | Waits for exit before scheduleRestart; Stop/Stop All cancel pending work |
| Process states and uptime | processMetadata/getProcessStates; StatusChip/formatUptime and renderer uptime state |
| stdout/stderr and separate output windows | appendOutput/flushPartialOutput/createTerminalWindow; terminal-window.js |
| Bounded application logs | MAX_OUTPUT_LINES = 1000 in main; terminal buffer also capped at 1000 |
| Automatic restart | Unexpected exits (spawn failures, nonzero exit, or signal), enabled per configuration; manual Stop does not trigger recovery |
| Bounded retries | MAX_RESTARTS = 5, RESTART_RESET_TIME = 60000; elapsed window checked on exit, manual start/restart clears counts |
| Restart timing | Valid integers 0–3600 inclusive; DEFAULT_RESTART_DELAY_SECONDS = 5; applies to scheduled manual and automatic restarts |
| Desktop notifications | Electron Notification in main, renderer Snackbar for UI feedback |
| Tray controls | updateTrayMenu: start/stop/cancel restart, restart, view logs, open logs window, bulk controls, settings |
| Drag to reorder | @hello-pangea/dnd in renderer and reorderConfigs IPC handler |
| Local configuration | Active code saves servio-config.json and servio-settings.json with fs under app userData; electron-store is a dependency, but is not the active persistence path in inspected code |
| Existing telemetry | Renderer initializes PostHog with autocapture and pageview capture; sends app_initialized. Website does not import it or make telemetry-free claims about the desktop app |
| Desktop appearance | Inspected light Material UI theme with purple primary #6750A4, process cards, status chips, dialogs, and settings. Website concept is explicitly labeled; no screenshot authenticity is claimed |
| License | Root README declares MIT, but the checkout has no LICENSE file and package.json has no license field. Site attributes MIT to the project README instead of fabricating a license file |

## Release verification

Read the public GitHub releases API through the connected GitHub tool on **November 3, 2026**:

https://api.github.com/repos/axvrma/servio/releases

Verified non-draft, non-prerelease `v1.0.1`, published March 31, 2026, with the uploaded asset `Servio-1.0.1-arm64.dmg` (macOS Apple Silicon). The website links to its actual returned download URL:

https://github.com/axvrma/servio/releases/download/v1.0.1/Servio-1.0.1-arm64.dmg

No Windows, Linux, or Intel Mac artifact was returned for that release. Those platforms receive source-build guidance, not invented download buttons. No star counts, download counts, performance metrics, or release promises are invented. Release links are a verified snapshot, not a live updater.

## Installation/build validation

Root scripts confirm `npm install`, `npm start`, `npm run package`, and `npm run make`. Forge config declares Squirrel, DMG, ZIP, DEB, and RPM makers. Native target OS tooling is required; macOS DMG generation requires macOS, and Linux package formats require appropriate native package tools. The native canvas dependency may need system libraries. We did not produce desktop artifacts or change the Electron application.

The root desktop test suite passes. The marketing website is independently installable and builds to website/dist with no Electron runtime.

## Deliberate boundaries

The site does not claim remote SSH management, cloud dashboards, Docker/Kubernetes orchestration, CPU/RAM analytics, cloud sync, unlimited retries, or zero downtime. Demo state never executes shell commands, accesses local files, uses the real desktop bridge, or requests OS notification permissions. Localhost addresses and project paths shown in the UI are illustrative.

## Subsequent desktop refresh

The audit above records the original application baseline. The desktop UI has since been redesigned to share the website’s dark charcoal/sage branding, fonts, icons, and terminal treatment. It now uses Electron 45.2.1 and Forge 8. The website product showcase uses actual screenshots captured from that redesigned app with illustrative local fixture projects, replacing the earlier conceptual light/purple illustration. See ../docs/DESKTOP_REDESIGN.md for the current implementation and verification.
