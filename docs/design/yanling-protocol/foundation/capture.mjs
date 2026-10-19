// Stage 2: real isolated backend for settings; separate, clearly labelled component fixtures.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '../../../..');
const runtime = path.join(root, 'data/yanling-phase0-runtime');
const marker = JSON.parse(
  await fs.readFile(path.join(runtime, 'backend-process.json'), 'utf8'),
);
assert.equal(path.resolve(marker.cwd), runtime);
assert.equal(marker.port, 3107);
const require = createRequire(path.join(root, 'web/package.json'));
const { chromium } = require('playwright');
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const report = {
  capturedAt: new Date().toISOString(),
  runtimeSource: 'real frontend and isolated backend; no response mocks',
  fixtureSource:
    'production components without authentication, API, or model runner',
  modelInvoked: false,
  screenshots: [],
  pageErrors: [],
  failedResponses: [],
  writes: [],
};
const output = path.join(directory, 'screenshots');
await fs.mkdir(output, { recursive: true });

async function capture(
  name,
  {
    theme,
    mobile = false,
    fixture = false,
    largeText = false,
    overlay,
    motionView = false,
  },
) {
  const context = await browser.newContext({
    storageState: path.join(runtime, 'admin-state.json'),
    viewport: largeText
      ? { width: 1024, height: 768 }
      : mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 960 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'reduce',
  });
  await context.addInitScript((theme) => {
    localStorage.setItem('miniclaw-theme', theme);
    localStorage.setItem('miniclaw-font-style', 'default');
    localStorage.setItem('yanling-motion', 'reduced');
  }, theme);
  const page = await context.newPage();
  page.on('pageerror', (error) =>
    report.pageErrors.push({ name, message: error.message }),
  );
  page.on('response', (response) => {
    if (response.status() >= 400)
      report.failedResponses.push({
        name,
        path: new URL(response.url()).pathname,
        status: response.status(),
      });
  });
  page.on('request', (request) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method()))
      report.writes.push({
        name,
        method: request.method(),
        path: new URL(request.url()).pathname,
      });
  });
  await page.goto(
    `http://127.0.0.1:5173${fixture ? '/tests/e2e/appearance-harness.html' : '/settings?tab=preferences'}`,
    { waitUntil: 'networkidle' },
  );
  await page.evaluate(() => document.fonts.ready);
  if (!fixture) {
    await page
      .getByRole('button', {
        name: theme === 'dark' ? '深色' : '浅色',
        exact: true,
      })
      .waitFor();
    const identity = await context.request.get(
      'http://127.0.0.1:3107/api/auth/me',
    );
    assert.equal(identity.status(), 200);
    const body = await identity.json();
    assert.equal(body.appearance.appName, '言灵序列');
    assert.equal(body.appearance.aiName, 'Miniclaw');
  }
  if (largeText) {
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '32px';
    });
    await page.getByRole('button', { name: '主要操作', exact: true }).focus();
  }
  if (overlay) {
    await page.getByRole('button', { name: overlay }).click();
    await page.getByRole('dialog').waitFor();
  }
  if (motionView)
    await page.getByText('交互动效', { exact: true }).scrollIntoViewIfNeeded();
  const metrics = await page.evaluate(() => {
    const rgb = (value) =>
      value
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number);
    const luminance = (value) =>
      rgb(value)
        .map((v) => {
          const s = v / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        })
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const contrast = (a, b) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((a, b) => b - a);
      return +((hi + 0.05) / (lo + 0.05)).toFixed(2);
    };
    const styles = getComputedStyle(document.body);
    const input = document.querySelector('#sample-input');
    const invalid = document.querySelector('#invalid-input');
    const button = [...document.querySelectorAll('button')].find(
      (el) => el.textContent === '主要操作',
    );
    return {
      title: document.title,
      classes: document.documentElement.className,
      motion: document.documentElement.dataset.motion,
      viewport: [innerWidth, innerHeight],
      rootFont: getComputedStyle(document.documentElement).fontSize,
      overflow: document.documentElement.scrollWidth > innerWidth,
      brokenImages: [...document.images].filter(
        (image) => !image.complete || !image.naturalWidth,
      ).length,
      bodyContrast: contrast(styles.color, styles.backgroundColor),
      ...(input
        ? {
            inputContrast: contrast(
              getComputedStyle(input).borderColor,
              getComputedStyle(input).backgroundColor,
            ),
          }
        : {}),
      ...(invalid
        ? {
            errorContrast: contrast(
              getComputedStyle(invalid).borderColor,
              getComputedStyle(invalid).backgroundColor,
            ),
          }
        : {}),
      ...(button
        ? {
            actionContrast: contrast(
              getComputedStyle(button).color,
              getComputedStyle(button).backgroundColor,
            ),
          }
        : {}),
    };
  });
  assert.equal(metrics.overflow, false, `${name}: horizontal overflow`);
  assert.equal(metrics.brokenImages, 0);
  assert.ok(metrics.bodyContrast >= 4.5);
  if (fixture) {
    assert.ok(metrics.inputContrast >= 3);
    assert.ok(metrics.errorContrast >= 3);
    assert.ok(metrics.actionContrast >= 4.5);
  }
  await page.screenshot({ path: path.join(output, `${name}.png`) });
  report.screenshots.push({
    name,
    evidence: fixture ? 'isolated component fixture' : 'real isolated backend',
    ...metrics,
  });
  await context.close();
}

try {
  await capture('settings-dark', { theme: 'dark' });
  await capture('settings-light', { theme: 'light' });
  await capture('settings-mobile', { theme: 'dark', mobile: true });
  await capture('settings-mobile-motion', {
    theme: 'dark',
    mobile: true,
    motionView: true,
  });
  await capture('components-dark', { theme: 'dark', fixture: true });
  await capture('components-light', { theme: 'light', fixture: true });
  await capture('components-mobile', {
    theme: 'dark',
    fixture: true,
    mobile: true,
  });
  await capture('components-large-text', {
    theme: 'dark',
    fixture: true,
    largeText: true,
  });
  await capture('components-dialog', {
    theme: 'dark',
    fixture: true,
    overlay: '打开对话框',
  });
  await capture('components-sheet', {
    theme: 'light',
    fixture: true,
    overlay: '打开抽屉',
  });
  assert.deepEqual(report.pageErrors, []);
  assert.deepEqual(report.failedResponses, []);
  assert.deepEqual(report.writes, []);
} finally {
  await fs.writeFile(
    path.join(directory, 'capture-report.json'),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  await browser.close();
}
console.log(
  `Captured ${report.screenshots.length} screenshots; no API writes or model calls.`,
);
