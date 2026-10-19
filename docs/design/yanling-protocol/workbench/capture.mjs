import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const root = process.cwd();
const require = createRequire(path.join(root, 'web/package.json'));
const { chromium } = require('playwright');
const directory = path.join(root, 'docs/design/yanling-protocol/workbench');
const runtime = path.join(root, 'data/yanling-phase0-runtime');
const marker = JSON.parse(
  await fs.readFile(path.join(runtime, 'backend-process.json'), 'utf8'),
);
assert.equal(path.resolve(marker.cwd), runtime);
assert.equal(marker.port, 3107);
const state = JSON.parse(
  await fs.readFile(path.join(runtime, 'admin-state.json'), 'utf8'),
);
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const output = path.join(directory, 'screenshots');
await fs.mkdir(output, { recursive: true });
const report = {
  capturedAt: new Date().toISOString(),
  modelInvoked: false,
  screenshots: [],
  pageErrors: [],
  failedResponses: [],
  writes: [],
};

async function capture(
  name,
  {
    width = 1440,
    height = 960,
    theme = 'dark',
    fixture = false,
    list = false,
    files = false,
    sessions = false,
    status,
    large = false,
  } = {},
) {
  const context = await browser.newContext({
    storageState: { cookies: state.cookies, origins: [] },
    viewport: { width, height },
    isMobile: width < 640,
    hasTouch: width < 640,
    reducedMotion: 'reduce',
  });
  await context.addInitScript((theme) => {
    localStorage.setItem('miniclaw-theme', theme);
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
  let url = 'http://127.0.0.1:5173';
  if (fixture) {
    await page.routeWebSocket('**/ws', () => {});
    url += '/tests/e2e/yanling-workbench-harness.html?conversation=1';
  } else {
    const response = await context.request.get(
      'http://127.0.0.1:3107/api/groups',
    );
    assert.equal(response.status(), 200);
    const body = await response.json();
    const group = Object.values(body.groups).find((group) => group.is_my_home);
    assert.ok(group);
    url += list ? '/chat' : `/chat/${group.folder}`;
  }
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) => image.decode().catch(() => {})),
    );
  });
  if (fixture) {
    await page.evaluate(() => window.__yanlingFixture.connect());
    if (status === 'tools')
      await page.evaluate(() => {
        window.__yanlingFixture.start();
        window.__yanlingFixture.delta();
        window.__yanlingFixture.tool();
      });
    if (status === 'offline')
      await page.evaluate(() => {
        window.__yanlingFixture.start();
        window.dispatchEvent(new Event('offline'));
      });
    if (status === 'error')
      await page.evaluate(() => window.__yanlingFixture.populate('error'));
    const scroll = page.locator('[data-message-scroll-root]');
    if (!status || status === 'error') {
      await scroll.hover();
      await page.mouse.wheel(0, -6000);
    }
  }
  if (large) {
    await page.evaluate(
      () => (document.documentElement.style.fontSize = '32px'),
    );
    await page.waitForFunction(
      () => getComputedStyle(document.documentElement).fontSize === '32px',
    );
  }
  if (files) {
    await page.getByRole('button', { name: '展开上下文面板' }).click();
    await page.getByRole('heading', { name: '当前上下文文件' }).waitFor();
  }
  if (sessions) {
    await page.getByRole('button', { name: '对话列表', exact: true }).click();
    await page.getByRole('dialog', { name: '对话列表' }).waitFor();
  }
  const metrics = await page.evaluate(() => ({
    route: location.pathname + location.search,
    title: document.title,
    viewport: [innerWidth, innerHeight],
    rootFont: getComputedStyle(document.documentElement).fontSize,
    mode: document
      .querySelector('[data-hc-chat-view]')
      ?.getAttribute('data-workbench-mode'),
    status: document
      .querySelector('[data-testid=run-status]')
      ?.getAttribute('data-phase'),
    overflow: document.documentElement.scrollWidth > innerWidth,
    brokenImages: [...document.images].filter(
      (image) => !image.complete || !image.naturalWidth,
    ).length,
    sendOrStopVisible: [...document.querySelectorAll('button')]
      .filter((button) =>
        ['发送消息', '停止当前运行'].includes(
          button.getAttribute('aria-label'),
        ),
      )
      .some((button) => {
        const box = button.getBoundingClientRect();
        return box.width > 0 && box.top >= 0 && box.bottom <= innerHeight;
      }),
  }));
  assert.equal(metrics.overflow, false, name);
  assert.equal(metrics.brokenImages, 0, name);
  if (!list && !sessions && !files)
    assert.equal(metrics.sendOrStopVisible, true, name);
  await page.screenshot({ path: path.join(output, `${name}.png`) });
  report.screenshots.push({
    name,
    source: fixture
      ? 'isolated production-component state; not model output'
      : 'real frontend + isolated backend; no response mocks',
    ...metrics,
  });
  await context.close();
}

try {
  await capture('runtime-empty-dark');
  await capture('runtime-empty-light', { theme: 'light' });
  await capture('runtime-mobile-list', { width: 390, height: 844, list: true });
  await capture('runtime-mobile-chat', { width: 390, height: 844 });
  await capture('runtime-sessions', { sessions: true });
  await capture('runtime-1024-large-text', {
    width: 1024,
    height: 768,
    large: true,
  });
  await capture('runtime-320-chat', { width: 320, height: 740 });
  await capture('fixture-conversation', { fixture: true });
  await capture('fixture-tools', { fixture: true, status: 'tools' });
  await capture('fixture-offline', { fixture: true, status: 'offline' });
  await capture('fixture-error', { fixture: true, status: 'error' });
  await capture('fixture-files', { fixture: true, files: true });
  await capture('fixture-320', { fixture: true, width: 320, height: 740 });
  await capture('fixture-large-text', {
    fixture: true,
    width: 1024,
    height: 768,
    large: true,
  });
  assert.deepEqual(report.pageErrors, []);
  assert.deepEqual(report.failedResponses, []);
  assert.deepEqual(report.writes, []);
} finally {
  await fs.writeFile(
    path.join(directory, 'capture-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  await browser.close();
}
console.log(
  `Captured ${report.screenshots.length} screenshots. No writes or model calls.`,
);
