# Desktop verification

Verified locally on November 3, 2026, on macOS Apple Silicon, using Node.js 24.19.0, Electron 45.2.1, and Electron Forge 8.0.1.

| Check | Result |
| --- | --- |
| Desktop renderer production build | Passed |
| Desktop source lint (undefined/unused symbols) | Passed |
| Process/configuration Node tests | 16 passed |
| Real Electron UI tests | 16 passed |
| WCAG 2 A/AA and 2.1 AA | No automated violations in workspace and add-process dialog |
| macOS Apple Silicon package | Built successfully in an isolated temporary output directory |
| ASAR verification | Required scripts, styles, local fonts and icons present; website, old output, reports, tests and development tools excluded |
| Packaged module assumptions | Main and preload require only Electron/Node built-ins; renderer dependencies are bundled |
| Runtime production dependency audit | Zero known npm vulnerabilities (`npm audit --omit=dev`) |
| Website TypeScript/lint/unit/build | Passed; 23 unit tests |
| Website browser regression suite | 20 passed, including the actual desktop screenshot switcher |

## Actual process tests

The browser tests launch the real Electron executable and preload/IPC bridge. Harmless local Node/npm processes run in disposable project folders. Tests cover starting/stopping/restarting, bulk operations, actual unexpected exits and automatic recovery, cancellation, disabled recovery, real configuration persistence and validation, process rename, create/remove confirmation, recovery switches, settings validation, status filtering, search, pointer/keyboard reordering, output windows, stdout/stderr, clipboard, clear, tray focus, minimum window width, and reduced motion.

The shutdown test records a fixture child's actual PID, quits the application, and checks that the process no longer exists. This verifies the corrected before-quit cleanup rather than only the renderer's status display.

The test harness disables login-item changes and native notifications and blocks outbound HTTP requests. It does not use the developer's saved workspace. Screenshots show the actual application with illustrative local fixture projects.

## Local commands

```bash
nvm use
npm ci
npm run build:renderer
npm test
npm run test:ui
npm run test:package
```

`test:package` uses a new temporary directory and validates the resulting ASAR; it does not overwrite an existing out/ application or publish a release.

## Limits and remaining upstream findings

Windows/Linux/Intel Mac bundles, code signing, notarization, installer execution, screen readers, and native OS notification presentation were not exercised on this host. The generated PNG/ICO/ICNS/tray assets are present, but non-macOS installers still need their native platform release checks.

The full development-tool audit reports **28 findings (24 moderate, 4 high)** inherited through Forge/installer dependencies: glob/minimatch and the appdmg image-size chain. The image-size advisory currently has no patched version in the selected upstream chain. These development tools are excluded from the packaged runtime. `npm audit --omit=dev` reports zero findings, and Electron itself was upgraded to 45.2.1. No incompatible global overrides were applied to older glob APIs to conceal the development audit results.

The existing desktop PostHog integration remains. No telemetry-free claim is made. No external service, release, or deployment was modified.
