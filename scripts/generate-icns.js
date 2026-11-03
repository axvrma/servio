const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { appIcon } = require('./brand-artwork');
if (process.platform !== 'darwin') throw new Error('ICNS generation requires macOS iconutil.');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'servio-icons-'));
const iconset = path.join(temp, 'Servio.iconset');
fs.mkdirSync(iconset);
try {
  for (const size of [16, 32, 128, 256, 512])
    for (const scale of [1, 2])
      fs.writeFileSync(
        path.join(iconset, `icon_${size}x${size}${scale === 2 ? '@2x' : ''}.png`),
        appIcon(size * scale),
      );
  execFileSync('iconutil', [
    '-c',
    'icns',
    iconset,
    '-o',
    path.join(__dirname, '..', 'assets', 'icon.icns'),
  ]);
  console.log('Generated shared-brand macOS ICNS.');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
