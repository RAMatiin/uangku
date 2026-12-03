/**
 * Generates the Uangku brand assets from a single vector source.
 * Run with: node scripts/generate-assets.mjs
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const outDir = path.resolve('assets/images');
await mkdir(outDir, { recursive: true });

const walletGroup = `
  <g filter="url(#shadow)">
    <rect x="236" y="300" width="556" height="360" rx="84" fill="#FFFFFF" fill-opacity="0.10" transform="rotate(-7 514 480)" />
    <rect x="208" y="356" width="608" height="384" rx="96" fill="url(#lime)" />
    <rect x="208" y="356" width="608" height="384" rx="96" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="6" />
    <rect x="564" y="486" width="252" height="156" rx="56" fill="#0A3326" />
    <circle cx="690" cy="564" r="26" fill="#D6FF7A" />
  </g>
`;

const defs = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0E4A36" />
      <stop offset="1" stop-color="#05251B" />
    </linearGradient>
    <linearGradient id="lime" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#E4FF9A" />
      <stop offset="1" stop-color="#A8E63F" />
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="28" stdDeviation="30" flood-color="#000000" flood-opacity="0.28" />
    </filter>
  </defs>
`;

const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${defs}
  <rect width="1024" height="1024" fill="url(#bg)" />
  <circle cx="860" cy="150" r="250" fill="#C8F169" fill-opacity="0.07" />
  <circle cx="120" cy="900" r="320" fill="#1FD18B" fill-opacity="0.08" />
  ${walletGroup}
</svg>`;

const adaptiveSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${defs}
  <g transform="translate(512 512) scale(0.66) translate(-512 -512)">
    ${walletGroup}
  </g>
</svg>`;

const monochromeSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g fill="#FFFFFF">
    <rect x="236" y="300" width="556" height="360" rx="84" fill-opacity="0.55" transform="rotate(-7 514 480)" />
    <rect x="208" y="356" width="608" height="384" rx="96" />
    <circle cx="690" cy="564" r="26" fill="#000000" />
  </g>
</svg>`;

const splashSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  ${defs}
  <g transform="translate(512 512) scale(0.88) translate(-512 -512)">
    ${walletGroup}
  </g>
</svg>`;

const outputs = [
  { name: 'icon.png', svg: iconSvg, size: 1024 },
  { name: 'adaptive-icon.png', svg: adaptiveSvg, size: 1024 },
  { name: 'monochrome-icon.png', svg: monochromeSvg, size: 1024 },
  { name: 'splash-icon.png', svg: splashSvg, size: 1024 },
  { name: 'favicon.png', svg: iconSvg, size: 96 },
];

for (const { name, svg, size } of outputs) {
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .png()
    .toFile(path.join(outDir, name));
  console.log(`generated assets/images/${name}`);
}
