import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: new Date('2026-11-03T10:30:00Z') });
  await page.clock.pauseAt(new Date('2026-11-03T10:30:01Z'));
  await page.goto('/');
});
const processCard = (page: import('@playwright/test').Page, id = 'api') =>
  page.getByTestId(`process-${id}`);

test('hero, navigation, real GitHub destinations, and page sections', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every process.Under control.');
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Features', exact: true })
    .click();
  await expect(page).toHaveURL(/#features$/);
  for (const id of ['features', 'demo', 'recovery', 'how-it-works', 'download'])
    await expect(page.locator(`#${id}`)).toBeAttached();
  await expect(page.getByRole('link', { name: 'Get Servio', exact: true }).first()).toHaveAttribute(
    'href',
    'https://github.com/axvrma/servio',
  );
  await expect(page.getByRole('link', { name: 'Download for macOS' })).toHaveAttribute(
    'href',
    /releases\/download\/v1\.0\.1\/Servio-1\.0\.1-arm64\.dmg$/,
  );
  await expect(page.getByText('Interactive Demo', { exact: false }).first()).toBeVisible();
});
test('start and stop update status and uptime', async ({ page }) => {
  const docs = processCard(page, 'docs');
  await page.getByRole('button', { name: 'Start Documentation', exact: true }).click();
  await expect(docs.locator('.status-chip')).toContainText('running');
  await page.clock.runFor(2000);
  await expect(docs.locator('.uptime')).toContainText('00:02');
  await page.getByRole('button', { name: 'Stop Documentation', exact: true }).click();
  await page.clock.runFor(2000);
  await expect(docs.locator('.status-chip')).toContainText('stopped');
  await expect(docs.locator('.uptime')).toContainText('00:02');
});
test('restart visibly stops, counts down, and resets uptime', async ({ page }) => {
  await page.getByRole('button', { name: 'Restart API Server', exact: true }).click();
  await expect(processCard(page).locator('.status-chip')).toContainText('stopping');
  await page.clock.runFor(500);
  await expect(processCard(page).locator('.status-chip')).toContainText('restarting');
  await page.clock.runFor(3000);
  await expect(processCard(page).locator('.status-chip')).toContainText('running');
  await expect(processCard(page).locator('.uptime')).toContainText('00:00');
});
test('bulk start, restart, and stop keep counts consistent', async ({ page }) => {
  await page.getByRole('button', { name: 'Start All', exact: true }).click();
  await expect(page.locator('.status-chip.chip-running')).toHaveCount(4);
  await page.getByRole('button', { name: 'Restart All', exact: true }).click();
  await expect(page.locator('.status-chip.chip-stopping')).toHaveCount(4);
  await page.getByRole('button', { name: 'Stop All', exact: true }).click();
  await page.clock.runFor(10000);
  await expect(page.locator('.status-chip.chip-stopped')).toHaveCount(4);
  await expect(page.getByLabel('Process counts')).toContainText('4 stopped');
});
test('crash produces matching logs and notification, then recovers', async ({ page }) => {
  await page.getByRole('button', { name: 'Simulate a Crash' }).click();
  await expect(processCard(page).locator('.status-chip')).toContainText('error');
  await expect(page.locator('.terminal-output')).toContainText('Process exited (code 1)');
  await expect(page.getByText('Demo notification', { exact: true })).toBeVisible();
  await page.clock.runFor(750);
  await expect(processCard(page).locator('.status-chip')).toContainText('restarting · 3s');
  await expect(page.locator('.terminal-output')).toContainText('Restart scheduled in 3s');
  await page.clock.runFor(3000);
  await expect(processCard(page).locator('.status-chip')).toContainText('running');
  await expect(page.locator('.terminal-output')).toContainText('process recovered');
  await expect(page.locator('.demo-notice')).toContainText('recovered');
});
test('disabled recovery stays in error until explicit start', async ({ page }) => {
  await page.getByRole('switch', { name: 'Auto-restart API Server', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Simulate a Crash' }).click();
  await page.clock.runFor(10000);
  await expect(processCard(page).locator('.status-chip')).toContainText('error');
  await page.getByRole('button', { name: 'Start API Server', exact: true }).first().click();
  await expect(processCard(page).locator('.status-chip')).toContainText('running');
});
test('stop and reset cancel pending recovery', async ({ page }) => {
  await page.getByRole('button', { name: 'Simulate a Crash' }).click();
  await page.clock.runFor(1000);
  await page.getByRole('button', { name: 'Stop API Server', exact: true }).click();
  await page.clock.runFor(10000);
  await expect(processCard(page).locator('.status-chip')).toContainText('stopped');
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await expect(page.locator('.status-chip.chip-running')).toHaveCount(3);
  await page.getByRole('button', { name: 'Simulate a Crash' }).click();
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await page.clock.runFor(10000);
  await expect(page.locator('.status-chip.chip-running')).toHaveCount(3);
  await expect(page.locator('.terminal-output')).not.toContainText('recovered');
});
test('selected logs, clear, copy, and autoscroll controls work', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'View logs for API Server', exact: true }).click();
  await expect(page.getByRole('button', { name: 'API', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.terminal-output')).toContainText('Listening on localhost:3000');
  await expect(page.locator('.terminal-output')).not.toContainText('Client ready');
  await page.getByRole('button', { name: 'Copy terminal output', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('[api]');
  await page.getByRole('checkbox', { name: 'Auto-scroll', exact: true }).uncheck();
  await expect(page.getByRole('checkbox', { name: 'Auto-scroll', exact: true })).not.toBeChecked();
  await page.getByRole('button', { name: 'Clear demo logs', exact: true }).click();
  await expect(page.locator('.terminal-output')).toContainText('Output cleared');
  await page.getByRole('button', { name: 'Web', exact: true }).click();
  await expect(page.locator('.terminal-output')).toContainText('Client ready');
});
test('copy source installation gives exact commands', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page
    .locator('.installation-card')
    .getByRole('button', { name: 'Copy', exact: true })
    .click();
  await expect(
    page.locator('.installation-card').getByRole('button', { name: 'Copied', exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'git clone https://github.com/axvrma/servio.git\ncd servio\nnpm install\nnpm start',
  );
});
test('recovery settings use a custom illustrative delay', async ({ page }) => {
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('spinbutton', { name: 'Restart delay in seconds' }).fill('8');
  await page.getByRole('button', { name: 'Simulate a Crash' }).click();
  await page.clock.runFor(750);
  await expect(processCard(page).locator('.status-chip')).toContainText('restarting · 8s');
  await page.clock.runFor(8000);
  await expect(processCard(page).locator('.status-chip')).toContainText('running');
});
test('recovery stories share the dashboard state', async ({ page }) => {
  await page.getByRole('button', { name: 'Replay Scenario', exact: true }).click();
  await expect(page.locator('.scenario-message')).toContainText('Failure detected');
  await page.clock.runFor(4000);
  await expect(page.locator('.scenario-message')).toContainText('running again');
  await page.getByRole('button', { name: 'Try without auto-restart' }).click();
  await page.clock.runFor(5000);
  await expect(page.locator('.scenario-message')).toContainText('Recovery is paused');
  await page.locator('.scenario-message').getByRole('button', { name: 'Start API Server' }).click();
  await expect(processCard(page).locator('.status-chip')).toContainText('running');
});
test('use cases support keyboard tabs and desktop illustration settings work', async ({ page }) => {
  await page.getByRole('tab', { name: 'Full-stack development' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('tab', { name: 'Background workers' })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('node worker.js');
  await page.getByRole('button', { name: 'Show recovery settings screenshot' }).click();
  await expect(page.getByRole('img', { name: /Actual Servio recovery settings/ })).toBeVisible();
  await page.getByRole('button', { name: 'Show desktop workspace screenshot' }).click();
  await expect(page.getByRole('img', { name: /Actual Servio desktop app/ })).toBeVisible();
});
test('mobile navigation opens, follows anchors, and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.runFor(50);
  const toggle = page.getByRole('button', {
    name: 'Open navigation',
    exact: true,
  });
  await toggle.click();
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Mobile navigation' })
    .getByRole('link', { name: 'Live Demo', exact: true })
    .click();
  await expect(page).toHaveURL(/#demo$/);
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toHaveCount(0);
  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
for (const width of [320, 390, 768, 1024, 1440]) {
  test(`no horizontal overflow or clipped controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.runFor(50);
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    for (const id of ['api', 'web', 'worker', 'docs']) {
      const rect = await processCard(page, id).boundingBox();
      expect(rect!.x).toBeGreaterThanOrEqual(0);
      expect(rect!.x + rect!.width).toBeLessThanOrEqual(width);
    }
    await page.getByRole('button', { name: 'Start Documentation', exact: true }).click();
    await expect(processCard(page, 'docs').locator('.status-chip')).toContainText('running');
  });
}
test('reduced motion preserves content and all lifecycle behavior', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(
    'auto',
  );
  await page.getByRole('button', { name: 'Simulate a Crash' }).click();
  await page.clock.runFor(4000);
  await expect(processCard(page).locator('.status-chip')).toContainText('running');
});
test('page has no runtime exceptions, third-party requests, or dead internal anchors', async ({
  page,
}) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:4173')) external.push(request.url());
  });
  await page.reload();
  const missing = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((l) => l.getAttribute('href')!)
        .filter((href) => href.length > 1 && !document.getElementById(href.slice(1))),
    );
  expect(missing).toEqual([]);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});
