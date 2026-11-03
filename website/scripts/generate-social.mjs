// Reproducible browser render of the site's original UI, not an app screenshot.
// Start npm run dev first. Optional argument: another local preview URL.
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const origin = process.argv[2] || 'http://127.0.0.1:5173';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 1000 },
    deviceScaleFactor: 1,
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(origin);
  await page.evaluate(() => document.fonts.ready);
  const preview = await page.locator('.desktop-window').screenshot();
  const font = await readFile(
    new URL(
      '../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
      import.meta.url,
    ),
  );
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(`<!doctype html><html lang="en"><meta charset="UTF-8"><style>
    @font-face{font-family:Geist;src:url(data:font/woff2;base64,${font.toString('base64')})}*{box-sizing:border-box}body{margin:0;background:#0b1114;color:#eef3f1;font-family:Geist,sans-serif;overflow:hidden;width:1200px;height:630px;background-image:radial-gradient(ellipse at 65% 65%,#36522c60,transparent 70%),linear-gradient(#a0d09008 1px,transparent 1px),linear-gradient(90deg,#a0d09008 1px,transparent 1px);background-size:100% 100%,48px 48px,48px 48px}.copy{position:absolute;left:66px;top:62px;width:450px}.brand{display:flex;align-items:center;gap:11px;font-size:44px;letter-spacing:-2px;font-weight:600}.brand span{color:#9fdeb1}.brand svg{width:40px;height:40px;color:#9fdeb1}.eyebrow{color:#a9c29b;font-size:10px;letter-spacing:2px;margin-top:54px}h1{font-size:68px;line-height:1.04;letter-spacing:-3.8px;font-weight:500;margin:22px 0}h1 span{color:#b4dfa3}p{font-size:15px;color:#a5b69e;line-height:1.8;max-width:360px}.meta{font-size:11px;color:#92aa88;margin-top:38px;letter-spacing:.4px}.preview{position:absolute;top:126px;left:557px;width:860px;border:1px solid #557648;border-radius:10px;box-shadow:0 35px 100px #0008;transform:perspective(1500px) rotateY(-9deg) rotateZ(1.5deg)}.label{position:absolute;left:573px;top:94px;font-size:9px;color:#9cb68f;letter-spacing:1.3px}</style><div class="copy"><div class="brand"><svg viewBox="0 0 32 32" fill="none"><path d="M5 10.5 11 16l-6 5.5M15 20h5l3-9 3 9h3" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>servio<span>.</span></div><div class="eyebrow">YOUR LOCAL WORKSPACE, SORTED.</div><h1>Every process.<br><span>Under control.</span></h1><p>Run it. Watch it. Keep it alive.<br>Your local processes, in one desktop workspace.</p><div class="meta">Open source &nbsp;·&nbsp; Desktop app &nbsp;·&nbsp; Built with Electron</div></div><div class="label">INTERACTIVE DEMO · SIMULATED PROCESSES</div><img class="preview" alt="Simulated process dashboard" src="data:image/png;base64,${preview.toString('base64')}"></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: new URL('../public/og-image.png', import.meta.url).pathname,
  });
  console.log('Created public/og-image.png (1200 × 630)');
} finally {
  await browser.close();
}
