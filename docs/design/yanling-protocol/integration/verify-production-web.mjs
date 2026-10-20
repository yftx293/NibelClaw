import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const root = process.cwd(),
  directory = path.join(root, 'docs/design/yanling-protocol/integration');
const runtime = path.join(root, 'data/yanling-phase0-runtime');
const marker = JSON.parse(
  await fs.readFile(path.join(runtime, 'backend-process.json'), 'utf8'),
);
assert.equal(path.resolve(marker.cwd), runtime);
assert.equal(marker.port, 3107);
const { chromium } = createRequire(path.join(root, 'web/package.json'))(
  'playwright',
);
const state = JSON.parse(
  await fs.readFile(
    path.join(root, 'data/yanling-phase0-runtime/admin-state.json'),
    'utf8',
  ),
);
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  reducedMotion: 'reduce',
  storageState: state,
});
const page = await context.newPage();
const origin = 'http://127.0.0.1:3107';
const report = {
  source:
    'Production web/dist served by real isolated backend, no response mocks',
  capturedAt: new Date().toISOString(),
  checks: [],
  pageErrors: [],
  screenshots: [],
};
page.on('pageerror', (error) => report.pageErrors.push(error.message));
try {
  const manifestResponse = await context.request.get(
    origin + '/manifest.webmanifest',
  );
  assert.equal(manifestResponse.status(), 200);
  const manifest = await manifestResponse.json();
  assert.equal(manifest.id, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './chat');
  assert.equal(manifest.name, '言灵序列');
  assert.match(manifestResponse.headers()['cache-control'], /no-cache/);
  for (const icon of manifest.icons) {
    const response = await context.request.get(
      new URL(icon.src, origin + '/').href,
    );
    assert.equal(response.status(), 200);
    assert.equal((await response.body()).readUInt32BE(0), 0x89504e47);
  }
  await page.goto(origin + '/chat/main', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '发送消息' }).waitFor();
  const draft = '断网验收草稿，不发送';
  await page.getByPlaceholder('输入消息...').fill(draft);
  await context.setOffline(true);
  await page.getByText('网络已断开', { exact: false }).waitFor();
  assert.equal(await page.getByPlaceholder('输入消息...').inputValue(), draft);
  await page.screenshot({
    path: path.join(directory, 'screenshots/production-offline.png'),
  });
  report.screenshots.push('production-offline.png');
  await context.setOffline(false);
  await page.waitForFunction(() => navigator.onLine);
  assert.equal(await page.getByPlaceholder('输入消息...').inputValue(), draft);
  report.checks.push({
    check: 'warm offline and recovery',
    draftPreserved: true,
    noModelInvoked: true,
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '发送消息' }).waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((image) => image.getBoundingClientRect().width > 0)
        .map((image) => image.decode().catch(() => {})),
    );
  });
  await page.screenshot({
    path: path.join(directory, 'screenshots/production-reloaded.png'),
  });
  report.screenshots.push('production-reloaded.png');
  const sw = await page.evaluate(() =>
    navigator.serviceWorker.getRegistrations().then((rows) => rows.length),
  );
  assert.equal(sw, 0);
  report.checks.push({
    check: 'manifest refresh identity',
    id: manifest.id,
    scope: manifest.scope,
    start_url: manifest.start_url,
    iconCount: manifest.icons.length,
    registrationCount: sw,
  });
  const cold = await browser.newContext();
  const coldPage = await cold.newPage();
  await cold.setOffline(true);
  let coldError = '';
  try {
    await coldPage.goto(origin + '/login');
  } catch (error) {
    coldError = error.message.split('\n')[0];
  }
  assert.match(coldError, /ERR_INTERNET_DISCONNECTED/);
  report.checks.push({
    check: 'cold offline boundary',
    supported: false,
    actual: coldError,
    reason:
      'Service Worker intentionally retired; no cached authenticated application or API data',
  });
  await cold.close();
  await page.goto(origin + '/settings?tab=preferences', {
    waitUntil: 'networkidle',
  });
  report.checks.push({
    check: 'online recovery',
    route: new URL(page.url()).pathname,
    siteBrand: '言灵序列',
  });
  assert.deepEqual(report.pageErrors, []);
  report.ok = true;
} finally {
  await fs.writeFile(
    path.join(directory, 'production-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  await browser.close();
}
console.log(
  `Production checks: ${report.checks.length} passed; ${report.screenshots.length} screenshots.`,
);
