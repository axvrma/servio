import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { mkdir, writeFile } from 'node:fs/promises';
const origin = process.argv[2] || 'http://127.0.0.1:4174';
await mkdir(new URL('../reports/', import.meta.url), { recursive: true });
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(origin);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  await writeFile(
    new URL('../reports/axe.json', import.meta.url),
    JSON.stringify(results, null, 2),
  );
  console.log(
    'Axe violations:',
    JSON.stringify(
      results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
const chrome = await launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless', '--no-sandbox'],
});
try {
  const result = await lighthouse(origin, {
    port: chrome.port,
    output: 'json',
    logLevel: 'error',
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
  });
  await writeFile(new URL('../reports/lighthouse.json', import.meta.url), result.report);
  console.log(
    'Lighthouse:',
    JSON.stringify(
      Object.fromEntries(
        Object.entries(result.lhr.categories).map(([id, c]) => [id, Math.round(c.score * 100)]),
      ),
    ),
  );
  console.log(
    'Failed audits:',
    JSON.stringify(
      Object.values(result.lhr.audits)
        .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'informative')
        .map((a) => ({
          id: a.id,
          score: a.score,
          title: a.title,
          value: a.displayValue,
        })),
      null,
      2,
    ),
  );
} finally {
  await chrome.kill();
}
