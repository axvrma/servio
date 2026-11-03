const fs = require('fs');
const path = require('path');
const { appIcon, dmgBackground } = require('./brand-artwork');
const images = [16, 32, 48, 64, 128, 256].map((size) => ({ size, data: appIcon(size) }));
let offset = 6 + 16 * images.length;
const directory = Buffer.alloc(offset);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(images.length, 4);
images.forEach((image, index) => {
  const p = 6 + index * 16;
  directory.writeUInt8(image.size === 256 ? 0 : image.size, p);
  directory.writeUInt8(image.size === 256 ? 0 : image.size, p + 1);
  directory.writeUInt16LE(1, p + 4);
  directory.writeUInt16LE(32, p + 6);
  directory.writeUInt32LE(image.data.length, p + 8);
  directory.writeUInt32LE(offset, p + 12);
  offset += image.data.length;
});
fs.writeFileSync(
  path.join(__dirname, '..', 'assets', 'icon.ico'),
  Buffer.concat([directory, ...images.map((image) => image.data)]),
);
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'dmg-background.png'), dmgBackground());
console.log('Generated shared-brand Windows ICO and DMG background.');
