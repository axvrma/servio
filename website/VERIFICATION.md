# Verification

Local verification on November 3, 2026, using Node.js 24.19.0 and Playwright Chromium.

| Check | Result |
| --- | --- |
| TypeScript | Passed (`tsc -b`, strict mode) |
| ESLint | Passed |
| Lifecycle unit tests | 23 passed |
| Browser tests | 20 passed |
| Existing desktop tests | 9 passed; application sources unchanged |
| Production build | Passed; static website/dist |
| Dependency audit | Zero known vulnerabilities, including development dependencies |
| WCAG 2 A/AA and 2.1 AA automated axe check | Zero violations at 1440, 390, and 320 px on the production preview |
| Lighthouse mobile performance | 97 |
| Lighthouse accessibility | 100 |
| Lighthouse best practices | 100 |
| Lighthouse SEO | 100 |
| Canonical / social / robots / sitemap | Passed with an explicit HTTPS .example test fixture |
| Third-party browser requests | None observed |
| Responsive widths | 320, 390, 768, 1024, 1440 px; no horizontal overflow |

## Test coverage

Unit tests exercise valid lifecycle transitions, ignored contradictory operations, consistent bulk actions, stop/reset cancellation, automatic versus manual recovery, zero and invalid delays, retry limits and 60-second reset behavior, late-clock catch-up, uptime, immutable state, and bounded logs. A seeded sequence of 2,000 actions checks state invariants.

Browser tests cover content and navigation, all process operations, bulk operations, simulated crash and recovery, automatic restart disabled, cancellation/reset, output filtering, clearing/copying logs, installation clipboard contents, configurable countdowns, recovery scenarios, keyboard use-case tabs, the desktop illustration settings view, responsive navigation including Escape/focus return, reduced motion, actual GitHub destinations, dead anchors, and runtime errors.

## Limits

Scores are local lab results from Lighthouse 13.5, not a guarantee for production hosting. The final public URL is not provided; Netlify's production URL or VITE_SITE_URL generates production metadata at build time. No external deployment, DNS, HTTPS service, or Netlify response headers were exercised.

Browser automation used Chromium. Safari, Firefox, screen readers, real touch hardware, actual desktop builds, and operating-system notifications were not tested. The marketing site's notifications are visibly simulated in-page messages. Its desktop showcase now uses screenshots of the redesigned Electron app with illustrative local fixture projects. See ../docs/DESKTOP_VERIFICATION.md for actual Electron test results.

The GitHub macOS Apple Silicon artifact was verified from the releases API; its binary was not downloaded or executed. Other platform artifacts are not promised. The root README declares MIT but no LICENSE file exists in the checkout; the site preserves that attribution accurately.

Raw optional audit outputs are generated into ignored reports/ by npm run audit:site. Reproduction commands and Netlify setup are in README.md.
