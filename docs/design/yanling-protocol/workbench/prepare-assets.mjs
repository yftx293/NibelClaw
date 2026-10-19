import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const root = process.cwd();
const require = createRequire(path.join(root, 'web/package.json'));
const sharp = require('sharp');
const directory = path.join(root, 'docs/design/yanling-protocol/workbench');
const output = path.join(root, 'web/public/assets/yanling');
await fs.mkdir(output, { recursive: true });
const records = [];
for (const [name, width, destination] of [
  ['rain-archive', 1536, 'rain-archive'],
  ['rain-archive', 960, 'rain-archive-mobile'],
  ['dragon-flame', 256, 'dragon-flame'],
]) {
  const source = path.join(directory, 'assets', `${name}-source.png`);
  const target = path.join(output, `${destination}.webp`);
  await sharp(source)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(target);
  const original = await sharp(source).metadata();
  const result = await sharp(target).metadata();
  records.push({
    source: path.relative(root, source).replaceAll('\\', '/'),
    target: path.relative(root, target).replaceAll('\\', '/'),
    sourceSize: [original.width, original.height],
    runtimeSize: [result.width, result.height],
    hasAlpha: result.hasAlpha,
    bytes: (await fs.stat(target)).size,
    sha256: createHash('sha256')
      .update(await fs.readFile(target))
      .digest('hex'),
    sourceSha256: createHash('sha256')
      .update(await fs.readFile(source))
      .digest('hex'),
  });
}
await fs.writeFile(
  path.join(directory, 'assets.json'),
  JSON.stringify(
    {
      provenance:
        'Two pre-existing untracked source PNGs found in this workspace at task start. Original generation receipts were not present; not claimed as generated in this turn or copyright-verified. Local runtime use only; public asset provenance remains a stage-5/7 check.',
      transformations:
        'WebP encoding and proportional resizing only; no UI, lettering or character drawn into the image.',
      assets: records,
    },
    null,
    2,
  ) + '\n',
);
console.log(
  records
    .map(
      (record) =>
        `${record.target}: ${record.bytes} bytes, alpha=${record.hasAlpha}`,
    )
    .join('\n'),
);
