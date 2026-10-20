// Real renderer + verified disposable backend. No model calls or fake writes.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { verifyStates } from './verify-states.mjs';
import { verifyMatrix } from './verify-matrix.mjs';
import { verifyExtras } from './verify-extras.mjs';
const root = process.cwd();
const require = createRequire(path.join(root, 'web/package.json'));
const { chromium } = require('playwright');
const runtime = path.join(root, 'data/yanling-phase0-runtime');
const directory = path.join(root, 'docs/design/yanling-protocol/pages');
const output = path.join(directory, 'screenshots');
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
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
await fs.mkdir(output, { recursive: true });
const reportName = process.argv.includes('--extras')
  ? 'extras-report.json'
  : process.argv.includes('--matrix')
    ? 'matrix-report.json'
    : process.argv.includes('--operations')
      ? 'operations-report.json'
      : process.argv.includes('--states')
        ? 'states-report.json'
        : 'capture-report.json';
const report = {
  capturedAt: new Date().toISOString(),
  modelInvoked: false,
  screenshots: [],
  checks: [],
  pageErrors: [],
  failedResponses: [],
  writes: [],
};
async function capture(
  name,
  route,
  {
    anonymous = false,
    width = 1440,
    height = 960,
    theme = 'dark',
    font,
    fixture,
    action,
    storage = state,
  } = {},
) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce',
    storageState: { cookies: anonymous ? [] : storage.cookies, origins: [] },
  });
  await context.addInitScript(
    (theme) => localStorage.setItem('miniclaw-theme', theme),
    theme,
  );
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
        path: new URL(request.url()).pathname,
        method: request.method(),
      });
  });
  if (fixture) await fixture(page);
  await page.goto(`http://127.0.0.1:5173${route}`, {
    waitUntil: 'networkidle',
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) => image.decode().catch(() => {})),
    );
  });
  if (font)
    await page.evaluate(
      (font) => (document.documentElement.style.fontSize = `${font}px`),
      font,
    );
  // html/body are locked by the app. Authentication must own its vertical scroll.
  const authScroll = await page.evaluate(() => {
    const shell = document.querySelector('.auth-shell');
    if (!shell) return null;
    const previous = shell.scrollTop;
    shell.scrollTop = shell.scrollHeight;
    const footer = shell
      .querySelector('.auth-footnote')
      .getBoundingClientRect();
    const reachable = footer.bottom <= innerHeight + 1 && footer.top >= 0;
    const result = {
      height: shell.clientHeight,
      scrollHeight: shell.scrollHeight,
      scrolled: shell.scrollTop,
      footerReachable: reachable,
    };
    shell.scrollTop = previous;
    return result;
  });
  if (authScroll)
    assert.equal(
      authScroll.footerReachable,
      true,
      `${name}: auth footer unreachable`,
    );
  if (action) await action(page);
  const metrics = await page.evaluate(() => ({
    actualRoute: location.pathname + location.search,
    viewport: [innerWidth, innerHeight],
    overflow: document.documentElement.scrollWidth > innerWidth,
    brokenImages: [...document.images].filter(
      (image) => !image.complete || !image.naturalWidth,
    ).length,
    headings: [...document.querySelectorAll('h1,h2')].map(
      (node) => node.textContent,
    ),
  }));
  assert.equal(metrics.overflow, false, `${name}: horizontal overflow`);
  assert.equal(metrics.brokenImages, 0, `${name}: image decoding`);
  await page.screenshot({ path: path.join(output, `${name}.png`) });
  report.screenshots.push({
    name,
    route,
    source: fixture
      ? 'isolated GET state fixture; no successful writes mocked'
      : 'real frontend + isolated backend; no response mocks',
    theme,
    font: font || 16,
    authScroll,
    ...metrics,
  });
  await fs.writeFile(
    path.join(directory, reportName),
    JSON.stringify(report, null, 2) + '\n',
  );
  console.log(`${name}: ${metrics.actualRoute}`);
  await context.close();
}
try {
  if (process.argv.includes('--extras')) {
    await verifyExtras({ browser, capture, state, report });
  } else if (process.argv.includes('--matrix')) {
    await verifyMatrix({ browser, capture, state, report });
  } else if (process.argv.includes('--states')) {
    await verifyStates({ browser, capture, runtime, state, report });
  } else {
    await capture('login-dark', '/login', { anonymous: true });
    await capture('login-light', '/login', { anonymous: true, theme: 'light' });
    await capture('login-390', '/login', {
      anonymous: true,
      width: 390,
      height: 844,
    });
    await capture('register', '/register', { anonymous: true });
    await capture('agents', '/agent-profiles');
    await capture('tasks', '/tasks');
    await capture('memory', '/memory');
    for (const section of ['skills', 'mcp', 'plugins'])
      await capture(`capabilities-${section}`, `/capabilities/${section}`);
    for (const tab of [
      'claude',
      'registration',
      'appearance',
      'system',
      'main-agent',
      'host-integration',
      'billing',
      'profile',
      'preferences',
      'my-channels',
      'security',
      'about',
    ])
      await capture(`settings-${tab}`, `/settings?tab=${tab}`);
    await capture('usage', '/usage');
    await capture('billing', '/billing');
    await capture('monitor', '/monitor');
    await capture('users', '/users');
    await capture('providers-onboarding', '/setup/providers');
    await capture('channels-onboarding', '/setup/channels');
    await capture('settings-390', '/settings?tab=preferences', {
      width: 390,
      height: 844,
    });
    await capture('settings-light', '/settings?tab=preferences', {
      theme: 'light',
    });
    await capture('tasks-320', '/tasks', { width: 320, height: 740 });
    await capture('settings-1024-large-text', '/settings?tab=preferences', {
      width: 1024,
      height: 768,
      font: 32,
    });
  }
  assert.deepEqual(report.pageErrors, [], 'Runtime page errors');
} finally {
  await fs.writeFile(
    path.join(directory, reportName),
    JSON.stringify(report, null, 2) + '\n',
  );
  await browser.close();
}
