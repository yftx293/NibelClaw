import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const root = process.cwd();
const directory = path.join(root, 'docs/design/yanling-protocol/runtime');
const runtime = path.join(root, 'data/yanling-phase0-runtime');
const marker = JSON.parse(
  await fs.readFile(path.join(runtime, 'backend-process.json'), 'utf8'),
);
assert.equal(path.resolve(marker.cwd), runtime);
assert.equal(marker.port, 3107);
const { chromium } = createRequire(path.join(root, 'web/package.json'))(
  'playwright',
);
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const report = {
  source:
    'Fixed production full app + real isolated backend; no response mocks',
  errors: [],
  blockedWrites: [],
  checks: [],
};
try {
  const context = await browser.newContext({
    storageState: path.join(runtime, 'admin-state.json'),
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
  });
  await context.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem'])
      Object.defineProperty(Storage.prototype, method, {
        configurable: true,
        value: () => {
          throw new DOMException(
            'Isolated storage policy denial',
            'SecurityError',
          );
        },
      });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', (error) => report.errors.push(error.message));
  await page.route('http://127.0.0.1:3107/api/**', (route) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())) {
      report.blockedWrites.push(new URL(route.request().url()).pathname);
      return route.abort();
    }
    return route.continue();
  });
  await page.goto('http://127.0.0.1:3107/chat/main', {
    waitUntil: 'networkidle',
  });
  const input = page.getByRole('textbox', { name: '消息草稿' });
  await input.fill('真实生产工作台：存储不可用仍可输入，不发送');
  await page.getByRole('button', { name: '展开上下文面板' }).click();
  const density = page.getByRole('button', { name: /显示密度/ });
  await density.click();
  assert.match(await density.textContent(), /紧凑/);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '关闭', exact: true }).click();
  assert.equal(await page.getByText(/未配置消息渠道/).count(), 0);
  assert.equal(
    await input.inputValue(),
    '真实生产工作台：存储不可用仍可输入，不发送',
  );
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((image) => image.getBoundingClientRect().width > 0)
        .map((image) => image.decode()),
    );
  });
  await page.screenshot({
    path: path.join(directory, 'screenshots/production-storage-denied.png'),
  });
  assert.equal(await page.getByText('这部分内容暂时无法显示').count(), 0);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.blockedWrites, []);
  report.checks.push({
    check: 'storage denied full production workbench',
    inputEditable: true,
    densitySessionFallback: true,
    bannerDismissed: true,
    modelInvoked: false,
  });
  report.ok = true;
} finally {
  await fs.writeFile(
    path.join(directory, 'production-fixes-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  await browser.close();
}
console.log('Fixed production storage-denial check passed.');
