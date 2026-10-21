import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const root = process.cwd();
const { chromium } = createRequire(path.join(root, 'web/package.json'))(
  'playwright',
);
const readme = await fs.readFile('README.md', 'utf8');
const scripts = JSON.parse(await fs.readFile('package.json', 'utf8')).scripts;
for (const match of readme.matchAll(/npm run ([\w:-]+)/g))
  assert.ok(scripts[match[1]], match[1]);
assert.ok(!readme.includes('delivery/screenshots/'));
const imageFiles = [
  ...new Set(
    [...readme.matchAll(/(?:src|srcset)="([^"\s]+)"/g)]
      .map((match) => match[1])
      .filter((value) => !/^https?:/.test(value)),
  ),
];
const images = [];
for (const file of imageFiles) {
  assert.ok(
    file.startsWith('docs/showcase/screenshots/') ||
      file === 'web/public/icons/logo-1024.png',
    file,
  );
  const data = await fs.readFile(file);
  assert.equal(data.subarray(1, 4).toString(), 'PNG');
  images.push({
    file,
    width: data.readUInt32BE(16),
    height: data.readUInt32BE(20),
    bytes: data.length,
    sha256: crypto.createHash('sha256').update(data).digest('hex'),
  });
}
const capture = JSON.parse(
  await fs.readFile('docs/showcase/capture-report.json', 'utf8'),
);
assert.equal(capture.task.finalizationReason, 'completed');
assert.ok(
  capture.task.tools.some((tool) => tool.name === 'read' && tool.completed),
);
assert.deepEqual(capture.errors, []);
for (const item of images.filter((item) =>
  item.file.startsWith('docs/showcase/'),
))
  assert.ok(
    capture.screenshots.some((shot) => shot.name === path.basename(item.file)),
    item.file,
  );

// GitHub's Markdown API sanitizes the README exactly as GFM. The local page
// below previews that HTML and embeds local images solely for visual review;
// it is documentation rendering, separate from the actual application captures.
let html = execFileSync('gh', ['api', 'markdown', '--input', '-'], {
  encoding: 'utf8',
  input: JSON.stringify({
    text: readme,
    mode: 'gfm',
    context: 'yftx293/NibelClaw',
  }),
});
assert.ok(html.includes('让智能体走进你的项目'));
assert.ok(html.includes('Electron Shell + 独立 Backend'));
for (const { file } of images) {
  const data =
    'data:image/png;base64,' + (await fs.readFile(file)).toString('base64');
  html = html
    .replaceAll(`src="${file}"`, `src="${data}"`)
    .replaceAll(`srcset="${file}"`, `srcset="${data}"`);
}
await fs.mkdir('data/readme-preview', { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const previews = [];
try {
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 1000 },
      colorScheme: theme,
    });
    const dark = theme === 'dark';
    await page.setContent(
      `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>NibelClaw README · GitHub Markdown preview</title><style>
      *{box-sizing:border-box}body{margin:0;background:${dark ? '#010409' : '#f6f8fa'};color:${dark ? '#e6edf3' : '#1f2328'};font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif}.markdown-body{max-width:1012px;margin:24px auto;padding:40px;background:${dark ? '#0d1117' : '#fff'};border:1px solid ${dark ? '#30363d' : '#d1d9e0'};border-radius:6px}h1{font-size:32px}h2{font-size:24px;border-bottom:1px solid ${dark ? '#30363d' : '#d1d9e0'};padding-bottom:.3em;margin-top:32px}h3{font-size:20px}p{margin:16px 0}a{color:${dark ? '#58a6ff' : '#0969da'};text-decoration:none}img{max-width:100%;height:auto;vertical-align:middle}p[align=center] img{margin:3px}pre{padding:16px;overflow:auto;background:${dark ? '#161b22' : '#f6f8fa'};border-radius:6px;font-size:13px}code{font-family:Consolas,monospace}p code,li code,td code{background:${dark ? '#30363d' : '#eff1f3'};padding:.15em .35em;border-radius:4px;font-size:85%}table{border-collapse:collapse;width:100%;font-size:14px}th,td{border:1px solid ${dark ? '#30363d' : '#d1d9e0'};padding:8px 12px;text-align:left}tr:nth-child(2n){background:${dark ? '#161b22' : '#f6f8fa'}}summary{cursor:pointer;padding:12px 0}sub{font-size:12px;color:${dark ? '#8b949e' : '#656d76'}}.anchor{display:none}@media(max-width:700px){.markdown-body{margin:0;padding:24px 16px;border:0}}
      </style><article class="markdown-body">${html}</article></html>`,
      { waitUntil: 'networkidle' },
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((image) => image.decode().catch(() => {})),
      );
    });
    const brokenLocal = await page
      .locator('img[src^="data:"]')
      .evaluateAll(
        (items) =>
          items.filter((img) => !img.complete || !img.naturalWidth).length,
      );
    assert.equal(brokenLocal, 0);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const preview = `data/readme-preview/${theme}.png`;
    await page.screenshot({ path: preview, fullPage: true });
    await page.screenshot({ path: `data/readme-preview/${theme}-fold.png` });
    previews.push({ theme, path: preview, localImagesDecoded: true });
    const gallery = page.locator('details').first();
    await gallery.locator('summary').click();
    assert.equal(await gallery.getAttribute('open'), '');
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.close();
  }
} finally {
  await browser.close();
}
const report = {
  checkedAt: new Date().toISOString(),
  markdownRenderer: 'GitHub Markdown API (GFM)',
  oldFailureScreenshotsReferenced: false,
  commandReferences: 'passed',
  applicationPageErrors: capture.errors.length,
  taskFinalization: capture.task.finalizationReason,
  images,
  previews: previews.map(({ path: previewPath, ...other }) => other),
};
await fs.writeFile(
  'docs/showcase/verification.json',
  JSON.stringify(report, null, 2) + '\n',
);
console.log(
  JSON.stringify({
    verified: true,
    images: images.length,
    previewThemes: previews.map((item) => item.theme),
    mobileOverflow: false,
  }),
);
