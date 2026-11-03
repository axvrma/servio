const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './test',
  testMatch: 'desktop-ui.spec.cjs',
  fullyParallel: false,
  workers: 1,
  timeout: 45000,
  reporter: [['list'], ['html', { outputFolder: 'desktop-playwright-report', open: 'never' }]],
  outputDir: 'desktop-test-results',
  use: { trace: 'retain-on-failure' },
});
