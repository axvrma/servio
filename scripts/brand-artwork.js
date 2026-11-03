// Code-native artwork shared by every desktop icon format. Matches the website SVG mark.
const { createCanvas } = require('canvas');
function rounded(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}
function symbol(ctx, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(5, 10.5);
  ctx.lineTo(11, 16);
  ctx.lineTo(5, 21.5);
  ctx.moveTo(15, 20);
  ctx.lineTo(20, 20);
  ctx.lineTo(23, 11);
  ctx.lineTo(26, 20);
  ctx.lineTo(29, 20);
  ctx.stroke();
}
function appIcon(size) {
  const canvas = createCanvas(size, size),
    ctx = canvas.getContext('2d');
  ctx.scale(size / 512, size / 512);
  const bg = ctx.createLinearGradient(70, 32, 410, 470);
  bg.addColorStop(0, '#293e2e');
  bg.addColorStop(0.55, '#15241d');
  bg.addColorStop(1, '#0d1916');
  rounded(ctx, 32, 32, 448, 448, 101);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#a6d88c0b';
  for (let n = 64; n < 512; n += 48) {
    ctx.beginPath();
    ctx.moveTo(n, 32);
    ctx.lineTo(n, 480);
    ctx.moveTo(32, n);
    ctx.lineTo(480, n);
    ctx.stroke();
  }
  ctx.restore();
  rounded(ctx, 33, 33, 446, 446, 100);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#73986960';
  ctx.stroke();
  ctx.save();
  ctx.translate(52, 64);
  ctx.scale(12, 12);
  ctx.shadowColor = '#80e6bd25';
  ctx.shadowBlur = 4;
  symbol(ctx, '#a8e5ba');
  ctx.restore();
  return canvas.toBuffer('image/png');
}
function trayIcon(size) {
  const canvas = createCanvas(size, size),
    ctx = canvas.getContext('2d');
  ctx.scale(size / 32, size / 32);
  ctx.translate(-1, 0);
  symbol(ctx, '#000000');
  return canvas.toBuffer('image/png');
}
function dmgBackground() {
  const canvas = createCanvas(540, 380),
    ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 540, 380);
  gradient.addColorStop(0, '#1e3021');
  gradient.addColorStop(1, '#0b1114');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 540, 380);
  ctx.save();
  ctx.translate(196, 23);
  ctx.scale(1.2, 1.2);
  symbol(ctx, '#a8e5ba');
  ctx.restore();
  ctx.font = '600 30px Helvetica,Arial,sans-serif';
  ctx.fillStyle = '#e6f0e0';
  ctx.fillText('servio.', 238, 54);
  ctx.fillStyle = '#a9c195';
  ctx.font = '12px Helvetica,Arial,sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Run it. Watch it. Keep it alive.', 270, 83);
  ctx.strokeStyle = '#9abf80';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(231, 206);
  ctx.lineTo(309, 206);
  ctx.lineTo(294, 191);
  ctx.moveTo(309, 206);
  ctx.lineTo(294, 221);
  ctx.stroke();
  ctx.font = '13px Helvetica,Arial,sans-serif';
  ctx.fillStyle = '#a9c195';
  ctx.fillText('Drag Servio to Applications to install', 270, 337);
  return canvas.toBuffer('image/png');
}
module.exports = { appIcon, trayIcon, dmgBackground };
