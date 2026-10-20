import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const directory = path.join(
  process.cwd(),
  'docs/design/yanling-protocol/runtime',
);
const { chromium } = createRequire(path.resolve('web/package.json'))(
  'playwright',
);
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
page.setDefaultTimeout(10000);
const report = { pageErrors: [], checks: [] };
page.on('pageerror', (error) => report.pageErrors.push(error.message));
try {
  await page.goto(pathToFileURL(path.join(directory, 'index.html')).href);
  const images = await page.evaluate(async () => {
    await Promise.all(
      [...document.images]
        .filter((image) => image.hasAttribute('src'))
        .map((image) => image.decode()),
    );
    return [...document.querySelectorAll('main img')].map((image) => ({
      src: image.getAttribute('src'),
      width: image.naturalWidth,
      height: image.naturalHeight,
    }));
  });
  assert.ok(images.every((image) => image.width > 0));
  report.checks.push({
    check: 'all gallery images decode',
    count: images.length,
  });
  await page.getByRole('button', { name: '隔离示例', exact: true }).click();
  assert.equal(
    await page.locator('article:visible:not([data-kind="fixture"])').count(),
    0,
  );
  const button = page.locator('button[data-label="fixture-conversation"]');
  await button.click();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').isVisible(), false);
  assert.equal(
    await button.evaluate((node) => node === document.activeElement),
    true,
  );
  report.checks.push({
    check: 'filter, zoom, Escape and focus return',
    passed: true,
  });
  await page.getByRole('button', { name: '全部', exact: true }).click();
  const groups = [
    [
      'overview-a',
      [
        'login-dark',
        'register-dark',
        'workbench-dark',
        'agents-dark',
        'skills-dark',
        'mcp-dark',
        'plugins-dark',
        'memory-dark',
        'tasks-dark',
        'usage-dark',
        'monitor-dark',
        'users-dark',
      ],
    ],
    [
      'overview-b',
      [
        'settings-claude',
        'settings-registration',
        'settings-appearance',
        'settings-system',
        'settings-main-agent',
        'settings-host-integration',
        'settings-billing',
        'settings-profile',
        'settings-preferences',
        'settings-my-channels',
        'settings-security',
        'settings-about',
      ],
    ],
    [
      'overview-c',
      [
        'login-light',
        'workbench-light',
        'settings-light',
        'login-390',
        'workbench-390',
        'agents-390',
        'skills-390',
        'memory-390',
        'tasks-390',
        'settings-390',
        'users-invites',
        'users-audit',
      ],
    ],
    [
      'overview-d',
      [
        'billing-enabled',
        'fixture-conversation',
        'fixture-conversation-light',
        'fixture-conversation-390',
        'fixture-files',
        'fixture-file-preview',
        'member-restricted-users',
        'password-restricted-users',
        'production-images-pending',
        'production-offline',
        'production-storage-denied',
        'channels-dark',
        'fixture-initialization',
        'providers-missing-model',
      ],
    ],
  ];
  for (const [name, names] of groups) {
    await page.evaluate((names) => {
      document
        .querySelectorAll('article')
        .forEach(
          (article) =>
            (article.hidden = !names.includes(
              article.querySelector('button').dataset.label,
            )),
        );
      document.querySelector('header').style.display = 'none';
    }, names);
    await page.screenshot({
      path: path.join(directory, name + '.png'),
      fullPage: true,
    });
  }
  report.images = images;
  assert.deepEqual(report.pageErrors, []);
  report.ok = true;
} finally {
  await fs.writeFile(
    path.join(directory, 'gallery-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  await browser.close();
}
console.log(`Gallery checks passed, ${report.images.length} images decoded.`);
