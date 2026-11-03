const fs = require('fs');
const path = require('path');
const { appIcon, trayIcon } = require('./brand-artwork');
const assets = path.join(__dirname, '..', 'assets');
fs.writeFileSync(path.join(assets, 'icon.png'), appIcon(512));
fs.writeFileSync(path.join(assets, 'tray-iconTemplate.png'), trayIcon(22));
fs.writeFileSync(path.join(assets, 'tray-iconTemplate@2x.png'), trayIcon(44));
console.log('Generated shared-brand app and macOS template tray PNGs.');
