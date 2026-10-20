import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(
  new URL('../../../../web/package.json', import.meta.url),
);
const sharp = require('sharp');
const source = new URL('./assets/auth-portrait-source.png', import.meta.url);
const output = new URL(
  '../../../../web/public/assets/yanling/auth-portrait.webp',
  import.meta.url,
);
await sharp(await fs.readFile(source))
  .resize({ width: 1024, withoutEnlargement: true })
  .webp({ quality: 84 })
  .toFile(fileURLToPath(output));
const metadata = await sharp(await fs.readFile(output)).metadata();
const sha = async (file) =>
  createHash('sha256')
    .update(await fs.readFile(file))
    .digest('hex');
await fs.writeFile(
  new URL('./asset.json', import.meta.url),
  JSON.stringify(
    {
      source: 'assets/auth-portrait-source.png',
      runtime: 'web/public/assets/yanling/auth-portrait.webp',
      sourceSha256: await sha(source),
      runtimeSha256: await sha(output),
      width: metadata.width,
      height: metadata.height,
      bytes: (await fs.stat(output)).size,
      creation:
        'AI generated with built-in image_gen on 2026-10-19; text-only prompt; no reference image',
      serviceOutput: 'exec-e14a759b-1a44-49e2-b3f1-52cfa1cc297c.png',
      character:
        'Chu Zihang / 楚子航, Dragon Raja / 龙族; unofficial fan-theme candidate',
      rights:
        'Character rights and public redistribution have not been verified. Local redesign only; publication belongs to later release review.',
      transformation:
        'Proportional resize and WebP encoding only; CSS crop at runtime; no UI or lettering baked in',
    },
    null,
    2,
  ) + '\n',
);
