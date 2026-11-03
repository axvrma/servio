// Build into a fresh temporary directory; never replace a developer's existing out/ app.
import { api } from '@electron-forge/core';
import { listPackage, extractFile } from '@electron/asar';
import { builtinModules } from 'node:module';
import { mkdtemp, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const outDir = await mkdtemp(path.join(tmpdir(), 'servio-package-'));
console.log('Isolated package output:', outDir);
const result = await api.package({ dir: process.cwd(), outDir, interactive: false });
for (const artifact of result) {
  const archive =
    process.platform === 'darwin'
      ? path.join(artifact.packagedPath, 'Servio.app', 'Contents', 'Resources', 'app.asar')
      : path.join(artifact.packagedPath, 'resources', 'app.asar');
  assert((await stat(archive)).size > 0);
  const entries = listPackage(archive);
  for (const file of [
    '/src/renderer/index.html',
    '/src/renderer/workspace.css',
    '/src/shared/design.css',
    '/src/terminal/terminal.css',
    '/dist/renderer.bundle.js',
    '/assets/fonts/geist-latin.woff2',
    '/assets/fonts/jetbrains-mono-latin.woff2',
    '/assets/icon.png',
  ])
    assert(entries.includes(file), `Missing packaged runtime asset: ${file}`);
  assert(
    !entries.some((file) =>
      /^\/(website|test|docs|scripts|desktop-playwright-report|desktop-test-results)(\/|$)/.test(
        file,
      ),
    ),
    'Development files leaked into the app',
  );
  assert(
    !entries.some(
      (file) =>
        file.includes('/node_modules/canvas/') || file.includes('/node_modules/playwright/'),
    ),
    'Development-only native/testing modules leaked into the app',
  );
  const allowed = new Set([...builtinModules, 'electron']);
  for (const name of ['src/main/main.js', 'src/main/preload.js']) {
    const source = extractFile(archive, name).toString('utf8');
    for (const match of source.matchAll(/require\(['"]([^'"]+)['"]\)/g))
      assert(allowed.has(match[1]), `A new unbundled dependency needs packaging: ${match[1]}`);
  }
  console.log('Verified packaged runtime assets and development-file exclusions:', archive);
}
await writeFile(path.join(outDir, 'verification.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
