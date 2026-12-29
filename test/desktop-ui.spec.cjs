const { test, expect, _electron: electron } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const root = path.resolve(__dirname, '..');
let desktop, page, temporary;
async function seed() {
  temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'servio-ui-'));
  const configs = [];
  for (const [alias, folder, command, autoRestart] of [
    ['API Server', 'api', 'npm run dev', true],
    ['Web Client', 'web', 'npm run start', false],
    ['Background Worker', 'worker', 'node worker.js', true],
    ['Documentation', 'docs', 'npm run docs', false],
  ]) {
    const directory = path.join(temporary, 'projects', 'atlas', folder);
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(
      path.join(directory, 'package.json'),
      JSON.stringify({
        name: 'servio-ui-fixture',
        version: '1.0.0',
        private: true,
        scripts: { dev: 'node server.cjs', start: 'node server.cjs', docs: 'node server.cjs' },
      }),
    );
    const script = `require('fs').writeFileSync('fixture.pid',String(process.pid));console.log('Process ready. Captured stdout is working.');console.error('Diagnostic line from stderr.');setInterval(()=>{},1000);`;
    await fs.writeFile(path.join(directory, 'server.cjs'), script);
    await fs.writeFile(path.join(directory, 'worker.js'), script);
    await fs.writeFile(
      path.join(directory, 'fail.cjs'),
      `console.log('Fixture starts, then exits with code 1.');setTimeout(()=>process.exit(1),800);`,
    );
    configs.push({ alias, folder: directory, command, autoRestart });
  }
  await fs.writeFile(path.join(temporary, 'servio-config.json'), JSON.stringify(configs));
  await fs.writeFile(
    path.join(temporary, 'servio-settings.json'),
    JSON.stringify({ restartDelaySeconds: 1 }),
  );
}
test.beforeEach(async () => {
  await seed();
  const env = { ...process.env, SERVIO_TEST_USER_DATA: temporary };
  delete env.ELECTRON_RUN_AS_NODE;
  desktop = await electron.launch({
    executablePath: require('electron'),
    args: [path.join(root, 'test', 'fixtures', 'electron-main.cjs')],
    env,
    timeout: 30000,
  });
  page = await desktop.firstWindow();
  await page.waitForSelector('h1');
  await expect(page.locator('.process-card')).toHaveCount(4);
  await page.evaluate(() => document.fonts.ready);
});
test.afterEach(async () => {
  if (desktop) await desktop.close();
  if (temporary) await fs.rm(temporary, { recursive: true, force: true });
});
const card = (name) =>
  page.locator('.process-card').filter({ has: page.getByRole('heading', { name, exact: true }) });
const state = (name) => card(name).locator('.process-status');
async function openEditor(name) {
  await page.getByRole('button', { name: `Edit ${name}`, exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
}

test('real Electron workspace uses the website branding and has no renderer exceptions', async () => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await expect(page.getByRole('heading', { name: 'Your processes.' })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
    'rgb(11, 17, 20)',
  );
  expect(await page.evaluate(() => document.fonts.check('12px Geist'))).toBe(true);
  await expect(page.locator('.workspace-counts')).toContainText('4stopped');
  await page.getByRole('button', { name: 'About Servio' }).click();
  await expect(page.getByRole('dialog')).toContainText('Run it. Watch it.');
  await expect(page.getByRole('dialog')).toContainText(`VERSION ${require('../package.json').version}`);
  expect(errors).toEqual([]);
});
test('real child processes start, stop, restart, update uptime, and write logs', async () => {
  await page.getByRole('button', { name: 'Start API Server', exact: true }).click();
  await expect(state('API Server')).toHaveText('running');
  await expect(card('API Server').locator('.process-uptime')).not.toHaveText('Uptime—');
  await page.getByRole('button', { name: 'View output for API Server', exact: true }).click();
  await expect(card('API Server').locator('.terminal-output')).toContainText('Process ready.', {
    timeout: 15000,
  });
  await expect(
    card('API Server').locator('.output-line.error').filter({ hasText: 'Diagnostic line' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Restart API Server', exact: true }).click();
  await expect(state('API Server')).toContainText('restarting', { timeout: 8000 });
  await expect(state('API Server')).toHaveText('running', { timeout: 8000 });
  await page.getByRole('button', { name: 'Stop API Server', exact: true }).click();
  await expect(state('API Server')).toHaveText('stopped', { timeout: 8000 });
});
test('bulk actions and pending recovery cancellation remain consistent', async () => {
  await page.getByRole('button', { name: 'Start all', exact: true }).click();
  await expect(page.locator('.process-status.running')).toHaveCount(4);
  await page.getByRole('button', { name: 'Restart all', exact: true }).click();
  await expect(page.locator('.process-status.restarting')).toHaveCount(4, { timeout: 10000 });
  await page.getByRole('button', { name: 'Stop all', exact: true }).click();
  await expect(page.locator('.process-status.stopped')).toHaveCount(4, { timeout: 10000 });
  await page.waitForTimeout(1400);
  await expect(page.locator('.process-status.stopped')).toHaveCount(4);
});
test('rename persists one configuration and duplicate aliases are rejected', async () => {
  await openEditor('Documentation');
  await page.getByRole('textbox', { name: 'Process name' }).fill('Project Docs');
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(card('Project Docs')).toHaveCount(1);
  await expect(card('Documentation')).toHaveCount(0);
  const configs = JSON.parse(await fs.readFile(path.join(temporary, 'servio-config.json'), 'utf8'));
  expect(configs).toHaveLength(4);
  await openEditor('Project Docs');
  await page.getByRole('textbox', { name: 'Process name' }).fill('API Server');
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('already exists');
  await expect(page.locator('.process-card')).toHaveCount(4);
});
test('create, edit, and remove use real persisted configuration with confirmation', async () => {
  await page.getByRole('button', { name: 'Add process', exact: true }).click();
  await page.getByRole('textbox', { name: 'Process name' }).fill('Local Tool');
  await page.getByRole('textbox', { name: 'Start command' }).fill('node worker.js');
  await page.getByRole('textbox', { name: 'Working directory' }).fill(temporary);
  await page.getByRole('dialog').getByRole('button', { name: 'Add process', exact: true }).click();
  await expect(card('Local Tool')).toHaveCount(1);
  await page.getByRole('button', { name: 'Remove Local Tool', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('project files are kept');
  await page.getByRole('button', { name: 'Keep process', exact: true }).click();
  await expect(card('Local Tool')).toHaveCount(1);
  await page.getByRole('button', { name: 'Remove Local Tool', exact: true }).click();
  await page.getByRole('button', { name: 'Remove process', exact: true }).click();
  await expect(card('Local Tool')).toHaveCount(0);
});
test('auto-restart switch persists while a process is running', async () => {
  await page.getByRole('button', { name: 'Start API Server', exact: true }).click();
  await expect(state('API Server')).toHaveText('running');
  await page.getByRole('switch', { name: 'Auto-restart API Server' }).uncheck();
  await expect(page.getByRole('switch', { name: 'Auto-restart API Server' })).not.toBeChecked();
  const configs = JSON.parse(await fs.readFile(path.join(temporary, 'servio-config.json'), 'utf8'));
  expect(configs.find((p) => p.alias === 'API Server').autoRestart).toBe(false);
  await expect(state('API Server')).toHaveText('running');
});
test('settings validate and persist restart timing', async () => {
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const input = page.getByRole('spinbutton', { name: 'Restart delay (seconds)' });
  await expect(input).toHaveValue('1');
  await input.fill('-1');
  await expect(page.getByRole('button', { name: 'Save settings' })).toBeDisabled();
  await input.fill('3');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(
    JSON.parse(await fs.readFile(path.join(temporary, 'servio-settings.json'), 'utf8'))
      .restartDelaySeconds,
  ).toBe(3);
});
test('search, status filters, empty results, and keyboard reordering work', async () => {
  await page.getByRole('searchbox', { name: 'Search processes' }).fill('docs');
  await expect(page.locator('.process-card')).toHaveCount(1);
  await page.getByRole('searchbox', { name: 'Search processes' }).fill('no such project');
  await expect(page.getByText('No processes found.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.locator('.process-card')).toHaveCount(4);
  await page.getByRole('button', { name: 'Reorder API Server', exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.process-card').first()).toHaveAttribute('data-process', 'Web Client');
  const configs = JSON.parse(await fs.readFile(path.join(temporary, 'servio-config.json'), 'utf8'));
  expect(configs[0].alias).toBe('Web Client');
  await page.getByRole('button', { name: 'Running', exact: false }).first().click();
  await expect(page.getByText('No processes found.')).toBeVisible();
});
test('dedicated output window has matching theme, filtering, copy and clear', async () => {
  await page.getByRole('button', { name: 'Start API Server', exact: true }).click();
  await expect(state('API Server')).toHaveText('running');
  const created = desktop.waitForEvent('window');
  await page
    .getByRole('button', { name: 'Open output window for API Server', exact: true })
    .click();
  const terminal = await created;
  await expect(terminal.locator('#terminal')).toContainText('Process ready.', { timeout: 15000 });
  await expect(terminal.locator('#process-status')).toHaveText('running');
  await terminal.getByRole('button', { name: 'Errors only', exact: true }).click();
  await expect(terminal.locator('#terminal')).toContainText('Diagnostic line');
  await expect(terminal.locator('#terminal')).not.toContainText('Process ready.');
  await terminal.getByRole('button', { name: 'Copy output', exact: true }).click();
  await expect(terminal.getByRole('status')).toContainText('copied');
  await terminal.getByRole('button', { name: 'All output', exact: true }).click();
  await terminal.getByRole('searchbox', { name: 'Find in output' }).fill('unmatched search');
  await expect(terminal.locator('#terminal')).toContainText('No lines match');
  await terminal.getByRole('searchbox', { name: 'Find in output' }).fill('');
  await terminal.getByRole('button', { name: 'Clear output', exact: true }).click();
  await expect(terminal.locator('#terminal')).toContainText('No output yet.');
});
test('output workspace reflects tray focus and process selection', async () => {
  await page.getByRole('button', { name: 'Output', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Every line, in view.' })).toBeVisible();
  await page.getByRole('button', { name: 'Web Client', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Output for Web Client' })).toBeVisible();
  await desktop.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].webContents.send('focus-process', 'Background Worker'),
  );
  await expect(page.getByRole('region', { name: 'Output for Background Worker' })).toBeVisible();
});
test('window minimum width and reduced motion remain usable', async () => {
  await desktop.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(760, 650));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  await page.getByRole('button', { name: 'Start Documentation', exact: true }).click();
  await expect(state('Documentation')).toHaveText('running');
});
test('unexpected process exits recover, cancellation works, and disabling recovery preserves Error', async () => {
  await openEditor('API Server');
  await page.getByRole('textbox', { name: 'Start command' }).fill('node fail.cjs');
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();
  await page.getByRole('button', { name: 'Start API Server', exact: true }).click();
  await expect(state('API Server')).toContainText('restarting', { timeout: 10000 });
  await expect(state('API Server')).toHaveText('running', { timeout: 8000 });
  await expect(state('API Server')).toContainText('restarting', { timeout: 8000 });
  await page.getByRole('button', { name: 'Cancel restart for API Server', exact: true }).click();
  await expect(state('API Server')).toHaveText('stopped');
  await page.getByRole('switch', { name: 'Auto-restart API Server' }).uncheck();
  await page.getByRole('button', { name: 'Start API Server', exact: true }).click();
  await expect(state('API Server')).toHaveText('error', { timeout: 10000 });
  await page.waitForTimeout(1300);
  await expect(state('API Server')).toHaveText('error');
});
test('pointer drag reorders the visual grid and persists its order', async () => {
  await desktop.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setSize(1280, 1000),
  );
  await page
    .getByRole('button', { name: 'Reorder API Server', exact: true })
    .dragTo(page.locator('.process-slot').nth(3));
  await expect(page.locator('.process-card').last()).toHaveAttribute('data-process', 'API Server');
  await expect
    .poll(
      async () =>
        JSON.parse(await fs.readFile(path.join(temporary, 'servio-config.json'), 'utf8')).at(-1)
          .alias,
    )
    .toBe('API Server');
});
test('real workspace and dialogs pass automated WCAG checks', async () => {
  let result = await new AxeBuilder({ page })
    .setLegacyMode(true)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.getByRole('button', { name: 'Add process', exact: true }).click();
  result = await new AxeBuilder({ page })
    .setLegacyMode(true)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(result.violations).toEqual([]);
});
test('quitting the desktop waits for real child processes to exit', async () => {
  await page.getByRole('button', { name: 'Start Background Worker', exact: true }).click();
  const pidFile = path.join(temporary, 'projects', 'atlas', 'worker', 'fixture.pid');
  await expect.poll(async () => fs.readFile(pidFile, 'utf8').catch(() => '')).not.toBe('');
  const pid = Number(await fs.readFile(pidFile, 'utf8'));
  expect(() => process.kill(pid, 0)).not.toThrow();
  await desktop.close();
  desktop = null;
  await expect
    .poll(() => {
      try {
        process.kill(pid, 0);
        return true;
      } catch {
        return false;
      }
    })
    .toBe(false);
});
test('capture authentic redesigned application screenshots', async () => {
  for (const name of ['API Server', 'Web Client', 'Background Worker'])
    await page.getByRole('button', { name: `Start ${name}`, exact: true }).click();
  await expect(page.locator('.process-status.running')).toHaveCount(3);
  await desktop.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setSize(1280, 1000),
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);
  await fs.mkdir(path.join(root, 'docs', 'screenshots'), { recursive: true });
  await page.screenshot({ path: path.join(root, 'docs', 'screenshots', 'desktop-workspace.png') });
  await page.screenshot({
    path: path.join(root, 'website', 'public', 'desktop-workspace.jpg'),
    type: 'jpeg',
    quality: 85,
    scale: 'css',
  });
  await page.getByRole('button', { name: 'View output for API Server', exact: true }).click();
  await expect(card('API Server').locator('.terminal-output')).toContainText('Process ready.', {
    timeout: 15000,
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(root, 'docs', 'screenshots', 'desktop-output.png') });
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('spinbutton', { name: 'Restart delay (seconds)' })).toHaveValue('1');
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(root, 'docs', 'screenshots', 'desktop-settings.png') });
  await page.screenshot({
    path: path.join(root, 'website', 'public', 'desktop-settings.jpg'),
    type: 'jpeg',
    quality: 85,
    scale: 'css',
  });
});
