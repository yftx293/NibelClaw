import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const root = process.cwd();
const { chromium } = createRequire(path.join(root, 'web/package.json'))(
  'playwright',
);
const directory = path.join(root, 'docs/design/yanling-protocol/integration');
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
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const report = {
  source: 'Real frontend + isolated backend; no successful response mocks',
  capturedAt: new Date().toISOString(),
  screenshots: [],
  pageErrors: [],
  failedResponses: [],
};
async function capture(
  name,
  route,
  {
    width = 1440,
    height = 960,
    anonymous = false,
    theme = 'dark',
    font = 16,
    action,
  } = {},
) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce',
    storageState: { cookies: anonymous ? [] : state.cookies, origins: [] },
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
  await page.goto('http://127.0.0.1:5173' + route, {
    waitUntil: 'networkidle',
  });
  if (font !== 16)
    await page.evaluate(
      (font) => (document.documentElement.style.fontSize = `${font}px`),
      font,
    );
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((image) => {
          const r = image.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        })
        .map((image) => image.decode().catch(() => {})),
    );
  });
  if (action) await action(page);
  const metrics = await page.evaluate(() => ({
    route: location.pathname + location.search,
    overflow: document.documentElement.scrollWidth > innerWidth,
    brokenVisibleImages: [...document.images]
      .filter((image) => {
        const r = image.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && !image.naturalWidth;
      })
      .map((image) => new URL(image.currentSrc).pathname),
    faceLayerVisible: (() => {
      const node = document.querySelector('.scene-figure');
      return !!node && node.getBoundingClientRect().width > 0;
    })(),
    sendVisible: [...document.querySelectorAll('button')].some((button) => {
      const r = button.getBoundingClientRect();
      return (
        button.getAttribute('aria-label') === '发送消息' &&
        r.top >= 0 &&
        r.bottom <= innerHeight
      );
    }),
    scrollRoot: document.querySelector('.auth-shell')
      ? {
          height: document.querySelector('.auth-shell').clientHeight,
          scrollHeight: document.querySelector('.auth-shell').scrollHeight,
        }
      : null,
  }));
  assert.equal(metrics.overflow, false, name);
  assert.deepEqual(metrics.brokenVisibleImages, [], name);
  if (route.startsWith('/chat'))
    assert.equal(metrics.sendVisible, true, `${name}: composer reachable`);
  await page.screenshot({
    path: path.join(directory, 'screenshots', name + '.png'),
  });
  report.screenshots.push({
    name,
    viewport: [width, height],
    theme,
    font,
    ...metrics,
  });
  console.log(name);
  await context.close();
}
try {
  for (const width of [1440, 1280, 1024, 768, 390, 320]) {
    await capture(`workbench-${width}`, '/chat/main', {
      width,
      height: width < 768 ? 844 : 768,
    });
    await capture(`login-${width}`, '/login', {
      width,
      height: width < 768 ? 740 : 768,
      anonymous: true,
    });
  }
  await capture('workbench-light', '/chat/main', { theme: 'light' });
  await capture('settings-768-large', '/settings?tab=preferences', {
    width: 768,
    height: 768,
    font: 32,
  });
  await capture('workbench-1024-large', '/chat/main', {
    width: 1024,
    height: 768,
    font: 32,
  });
  await capture('login-390-keyboard', '/login', {
    width: 390,
    height: 420,
    anonymous: true,
    action: async (page) => {
      await page.getByLabel('密码', { exact: true }).focus();
      await page
        .getByRole('button', { name: '登录', exact: true })
        .scrollIntoViewIfNeeded();
    },
  });
  const page = await browser.newPage({ viewport: { width: 920, height: 460 } });
  await page.goto('http://127.0.0.1:5173/login');
  await page.setContent(
    `<html><body style="margin:0;background:#101418;color:#e4e8e9;font:14px system-ui;padding:32px"><h1 style="color:#c4a46a">言灵序列 · 同源图标实际尺寸</h1><div style="display:flex;align-items:center;gap:32px">${[24, 32, 48, 128, 192].map((size) => `<div><img src="http://127.0.0.1:5173/icons/icon-${size}.png?v=yanling-20261020" width="${size}" height="${size}"><p>${size}px</p></div>`).join('')}</div><p>PNG / PWA / ICO / ICNS 来源一致，文字与控件仍为 DOM。</p></body></html>`,
  );
  await page.evaluate(() =>
    Promise.all([...document.images].map((image) => image.decode())),
  );
  await page.screenshot({
    path: path.join(directory, 'screenshots/icons-actual-size.png'),
  });
  await page.close();
  assert.deepEqual(report.pageErrors, []);
  report.ok = true;
} finally {
  await fs.writeFile(
    path.join(directory, 'responsive-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  await browser.close();
}
