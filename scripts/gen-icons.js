/**
 * Generates square brand assets (icon, adaptive-icon, splash, favicon) from the
 * real logo by centering it on a clean white canvas. Run: node scripts/gen-icons.js
 */
const sharp = require('sharp');
const path = require('path');

const ASSETS = path.join(__dirname, '..', 'assets');
const LOGO = path.join(ASSETS, 'logo.png');
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

async function square(size, logoScale, out) {
  const inner = Math.round(size * logoScale);
  // Trim the source's surrounding whitespace so the robot fills the canvas.
  const logo = await sharp(LOGO)
    .trim({ background: WHITE, threshold: 12 })
    .resize(inner, inner, { fit: 'contain', background: WHITE })
    .toBuffer();
  const meta = await sharp(logo).metadata();
  const top = Math.round((size - meta.height) / 2);
  const left = Math.round((size - meta.width) / 2);
  await sharp({
    create: { width: size, height: size, channels: 4, background: WHITE },
  })
    .composite([{ input: logo, top, left }])
    .png()
    .toFile(path.join(ASSETS, out));
  console.log('wrote', out, `${size}x${size}`);
}

(async () => {
  await square(1024, 0.86, 'icon.png');
  await square(1024, 0.62, 'adaptive-icon.png'); // safe zone for Android mask
  await square(1024, 0.5, 'splash.png');
  await square(48, 0.92, 'favicon.png');
})();
