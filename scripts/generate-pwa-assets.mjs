/**
 * Generates the PWA icons used by public/manifest.json from the app icon.
 * Run with: node scripts/generate-pwa-assets.mjs
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const source = path.resolve('assets/images/icon.png');
const outDir = path.resolve('public/icons');
await mkdir(outDir, { recursive: true });

const targets = [
  { name: 'icon-192.png', size: 192, padding: 0 },
  { name: 'icon-512.png', size: 512, padding: 0 },
  // Maskable icons need a safe zone: keep the artwork inside the inner 76%.
  { name: 'maskable-512.png', size: 512, padding: 0.12 },
  { name: 'apple-touch-icon.png', size: 180, padding: 0 },
];

for (const { name, size, padding } of targets) {
  const inner = Math.round(size * (1 - padding * 2));
  const icon = await sharp(source).resize(inner, inner).png().toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 11, g: 61, b: 46, alpha: 1 },
    },
  })
    .composite([{ input: icon, gravity: 'center' }])
    .png()
    .toFile(path.join(outDir, name));

  console.log(`generated public/icons/${name}`);
}
