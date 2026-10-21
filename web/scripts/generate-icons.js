#!/usr/bin/env node
// Deterministic derivatives of the selected generated sources. No AI/network calls.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..',
);
const directory = 'docs/design/yanling-protocol/integration';
const sources = `${directory}/assets`;
const runtime = 'web/public/assets/yanling';
const assets = [];
const revision = 'yanling-20261020';
const sha = (data) => createHash('sha256').update(data).digest('hex');
async function derivative(
  id,
  source,
  output,
  transform,
  requireTransparency = false,
) {
  const input = await fs.readFile(path.join(root, source));
  const buffer = await transform(sharp(input)).toBuffer();
  await fs.writeFile(path.join(root, output), buffer);
  const info = await sharp(buffer).metadata();
  assets.push({
    id,
    source,
    runtime: output,
    size: [info.width, info.height],
    require_transparency: requireTransparency,
    source_sha256: sha(input),
    runtime_sha256: sha(buffer),
    bytes: buffer.length,
  });
  return buffer;
}

await fs.mkdir(path.join(root, runtime), { recursive: true });
const markSource = `${sources}/dragon-mark.png`;
const mark = await derivative(
  'brand-mark',
  markSource,
  `${runtime}/dragon-mark-v1.webp`,
  (im) => im.resize(256, 256).webp({ quality: 90 }),
  true,
);
await derivative(
  'rain-environment',
  `${sources}/rain-environment.png`,
  `${runtime}/rain-environment-v1.webp`,
  (im) => im.resize(1536, 1024).webp({ quality: 82 }),
);
await derivative(
  'rain-environment-mobile',
  `${sources}/rain-environment.png`,
  `${runtime}/rain-environment-mobile-v1.webp`,
  (im) =>
    im
      .resize(640, 960, { fit: 'cover', position: 'right' })
      .webp({ quality: 78 }),
);
await derivative(
  'chu-figure',
  `${sources}/chu-figure.png`,
  `${runtime}/chu-figure-v1.webp`,
  (im) => im.resize({ height: 1152 }).webp({ quality: 86 }),
  true,
);
await derivative(
  'chu-figure-mobile',
  `${sources}/chu-figure.png`,
  `${runtime}/chu-figure-mobile-v1.webp`,
  (im) => im.resize({ height: 576 }).webp({ quality: 82 }),
  true,
);
await derivative(
  'auth-mobile',
  'docs/design/yanling-protocol/pages/assets/auth-portrait-source.png',
  `${runtime}/auth-portrait-mobile-v1.webp`,
  (im) => im.resize(480, 720).webp({ quality: 80 }),
);

// Square app tiles use a quiet dark plane; maskable art stays inside safe circle.
const sourceBuffer = await fs.readFile(path.join(root, markSource));
async function tile(size, fraction = 0.72) {
  const inner = Math.round(size * fraction);
  return sharp({
    create: { width: size, height: size, channels: 4, background: '#101418' },
  })
    .composite([
      {
        input: await sharp(sourceBuffer)
          .resize(inner, inner, { fit: 'contain' })
          .png()
          .toBuffer(),
        gravity: 'centre',
      },
    ])
    .png()
    .toBuffer();
}
const sizes = [
  16, 24, 32, 48, 64, 72, 96, 128, 144, 152, 192, 256, 384, 512, 1024,
];
const tiles = new Map();
for (const size of sizes) {
  const buffer = await tile(size);
  tiles.set(size, buffer);
  const output =
    size === 1024
      ? 'web/public/icons/logo-1024.png'
      : `web/public/icons/icon-${size}.png`;
  await fs.writeFile(path.join(root, output), buffer);
  assets.push({
    id: `app-icon-${size}`,
    source: markSource,
    runtime: output,
    size: [size, size],
    source_sha256: sha(sourceBuffer),
    runtime_sha256: sha(buffer),
    bytes: buffer.length,
  });
}
for (const [id, size, fraction, output] of [
  ['maskable-icon', 512, 0.6, 'web/public/icons/icon-512-maskable.png'],
  ['apple-touch', 180, 0.72, 'web/public/icons/apple-touch-icon-180.png'],
]) {
  const buffer = await tile(size, fraction);
  await fs.writeFile(path.join(root, output), buffer);
  assets.push({
    id,
    source: markSource,
    runtime: output,
    size: [size, size],
    source_sha256: sha(sourceBuffer),
    runtime_sha256: sha(buffer),
    bytes: buffer.length,
  });
}
const logoPng = await sharp(mark).png().toBuffer();
const embedded = `data:image/png;base64,${logoPng.toString('base64')}`;
const glyph = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="28" fill="#101418"/><image href="${embedded}" x="28" y="28" width="200" height="200"/></svg>`;
await fs.writeFile(path.join(root, 'web/public/favicon.svg'), glyph);
await fs.writeFile(path.join(root, 'web/public/icons/loading-logo.svg'), glyph);
await fs.writeFile(
  path.join(root, 'web/public/icons/logo-text.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 160"><image href="${embedded}" x="0" y="0" width="160" height="160"/><text x="185" y="75" fill="#c4a46a" font-family="serif" font-size="48">NibelClaw</text><text x="188" y="115" fill="#9ba8b1" font-family="sans-serif" font-size="22" letter-spacing="3">NIBELUNG ARCHIVE</text></svg>`,
);

// PNG-compressed Windows ICO and modern PNG ICNS chunks; no platform binaries needed.
function ico(entries) {
  const header = Buffer.alloc(6 + 16 * entries.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  let offset = header.length;
  entries.forEach(([size, data], index) => {
    const at = 6 + index * 16;
    header[at] = size === 256 ? 0 : size;
    header[at + 1] = header[at];
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...entries.map(([, data]) => data)]);
}
const iconIco = ico(
  [16, 24, 32, 48, 64, 128, 256].map((size) => [size, tiles.get(size)]),
);
await fs.writeFile(path.join(root, 'web/public/favicon.ico'), iconIco);
await fs.writeFile(path.join(root, 'electron/assets/miniclaw.ico'), iconIco);
await fs.writeFile(
  path.join(root, 'electron/assets/miniclaw-icon.png'),
  tiles.get(512),
);
const chunks = [
  ['ic07', 128],
  ['ic08', 256],
  ['ic09', 512],
  ['ic10', 1024],
].map(([type, size]) => {
  const data = tiles.get(size),
    header = Buffer.alloc(8);
  header.write(type);
  header.writeUInt32BE(data.length + 8, 4);
  return Buffer.concat([header, data]);
});
const icnsHeader = Buffer.alloc(8);
icnsHeader.write('icns');
icnsHeader.writeUInt32BE(
  8 + chunks.reduce((sum, chunk) => sum + chunk.length, 0),
  4,
);
await fs.writeFile(
  path.join(root, 'electron/assets/miniclaw.icns'),
  Buffer.concat([icnsHeader, ...chunks]),
);
await fs.writeFile(
  path.join(root, directory, 'assets.json'),
  JSON.stringify(
    {
      version: 1,
      revision,
      creation:
        'Built-in image_gen; receipts in assets/generation.json; login source reused with original receipt',
      assets,
    },
    null,
    2,
  ) + '\n',
);
await fs.writeFile(
  path.join(root, directory, 'audit-manifest.json'),
  JSON.stringify(
    {
      version: 1,
      assets: assets.map(({ runtime_sha256, bytes, ...asset }) => asset),
    },
    null,
    2,
  ) + '\n',
);
console.log(
  `Generated ${assets.length} audited raster derivatives, favicon, ICO and ICNS from selected sources.`,
);
