import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const root = process.cwd();
const { chromium } = createRequire(path.join(root, 'web/package.json'))(
  'playwright',
);
const directory = path.join(root, 'docs/design/yanling-protocol/runtime');
const runtime = path.join(root, 'data/yanling-phase0-runtime');
const marker = JSON.parse(
  await fs.readFile(path.join(runtime, 'backend-process.json'), 'utf8'),
);
assert.equal(path.resolve(marker.cwd), runtime);
assert.equal(marker.port, 3107);
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const report = {
  measuredAt: new Date().toISOString(),
  checks: [],
  errors: [],
  environment: {
    node: process.version,
    browser: browser.version(),
    platform: process.platform,
    production: 'http://127.0.0.1:3107',
    fixture: 'http://127.0.0.1:5180',
  },
};
let releaseImages;
try {
  const context = await browser.newContext({
    storageState: path.join(runtime, 'admin-state.json'),
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) =>
    report.errors.push({
      source: 'production',
      message: error.message,
      stack: error.stack,
    }),
  );
  const imageGate = new Promise((resolve) => (releaseImages = resolve));
  let held = 0;
  await page.route('http://127.0.0.1:3107/assets/yanling/**', async (route) => {
    held++;
    await imageGate;
    await route.continue().catch(() => {});
  });
  const started = performance.now();
  await page.goto('http://127.0.0.1:3107/chat/main', {
    waitUntil: 'domcontentloaded',
  });
  const input = page.getByPlaceholder('输入消息...');
  await input.fill('素材未加载时的验收草稿，不发送');
  const inputReadyMs = Math.round(performance.now() - started);
  assert.equal(await input.inputValue(), '素材未加载时的验收草稿，不发送');
  assert.ok(held > 0);
  const decodedBeforeRelease = await page
    .locator('.scene-image')
    .evaluate((image) => image.naturalWidth);
  assert.equal(decodedBeforeRelease, 0);
  await page.screenshot({
    path: path.join(directory, 'screenshots/production-images-pending.png'),
    timeout: 10000,
  });
  report.checks.push({
    check: 'first input independent of decorative image loading',
    source: 'Real production full app, actual requests held then continued',
    heldImageRequests: held,
    decodedBeforeRelease,
    inputReadyMs,
    draftPreserved: true,
    sent: false,
    benchmark: false,
  });
  releaseImages();
  await page.locator('.scene-image').evaluate((image) => image.decode());
  await page.waitForFunction(
    () =>
      document.querySelector('[data-testid=run-status]')?.dataset.phase ===
      'ready',
  );
  await context.setOffline(true);
  await page
    .getByTestId('run-status')
    .getByText('网络已断开', { exact: true })
    .waitFor();
  assert.equal(await input.inputValue(), '素材未加载时的验收草稿，不发送');
  await page.screenshot({
    path: path.join(directory, 'screenshots/production-offline.png'),
  });
  await context.setOffline(false);
  await page.waitForFunction(() => navigator.onLine);
  assert.equal(await input.inputValue(), '素材未加载时的验收草稿，不发送');
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByPlaceholder('输入消息...').waitFor();
  await page.waitForFunction(
    () =>
      document.querySelector('[data-testid=run-status]')?.dataset.phase ===
      'ready',
  );
  report.checks.push({
    check: 'production warm offline, online and reload',
    draftPreservedAcrossDisconnect: true,
    routeRestored: new URL(page.url()).pathname,
    draftPersistenceAcrossReloadClaimed: false,
  });
  const registrations = await page.evaluate(() =>
    navigator.serviceWorker.getRegistrations().then((rows) => rows.length),
  );
  assert.equal(registrations, 0);
  await context.close();

  const fixture = await browser.newContext({
    viewport: { width: 1440, height: 960 },
  });
  const sample = await fixture.newPage();
  sample.on('pageerror', (error) =>
    report.errors.push({
      source: 'fixture',
      message: error.message,
      stack: error.stack,
    }),
  );
  await sample.routeWebSocket('**/ws', () => {});
  await sample.goto(
    'http://127.0.0.1:5180/tests/e2e/yanling-workbench-harness.html?conversation=1',
    { waitUntil: 'networkidle' },
  );
  await sample.evaluate(() => {
    window.__yanlingFixture.connect();
    window.__yanlingFixture.start();
  });
  await sample.getByTestId('run-status').waitFor();
  const cdp = await fixture.newCDPSession(sample);
  await cdp.send('Performance.enable');
  const before = await cdp.send('Performance.getMetrics');
  const measure = await sample.evaluate(async () => {
    const scene = document.querySelector('[data-testid=scene-layer]');
    const original = scene;
    let mutations = 0;
    const observer = new MutationObserver(
      (records) => (mutations += records.length),
    );
    observer.observe(scene, {
      subtree: true,
      attributes: true,
      childList: true,
      characterData: true,
    });
    const start = performance.now();
    for (let i = 0; i < 40; i++) {
      window.__yanlingFixture.delta();
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    window.__yanlingFixture.tool();
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    observer.disconnect();
    return {
      events: 40,
      durationMs: Math.round(performance.now() - start),
      sceneDomMutations: mutations,
      nodeRetained:
        original === document.querySelector('[data-testid=scene-layer]'),
      phase: document.querySelector('[data-testid=run-status]').dataset.phase,
    };
  });
  const after = await cdp.send('Performance.getMetrics');
  const metric = (data, name) =>
    data.metrics.find((row) => row.name === name).value;
  assert.equal(measure.sceneDomMutations, 0);
  assert.equal(measure.nodeRetained, true);
  assert.equal(measure.phase, 'tools');
  report.checks.push({
    check: 'scene stable while controlled stream events update',
    source:
      'Existing production ChatView + isolated store events, not model output',
    ...measure,
    scriptDurationSeconds: +(
      metric(after, 'ScriptDuration') - metric(before, 'ScriptDuration')
    ).toFixed(4),
    interpretation:
      'DOM stability and measured scripting only; not a React render count or fixed FPS claim',
  });
  const paused = await sample.evaluate(async () => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    const scene = document.querySelector('[data-testid=scene-layer]');
    const rain = document.querySelector('.scene-rain');
    return {
      dataPaused: scene.dataset.paused,
      animationState: getComputedStyle(rain).animationPlayState,
    };
  });
  assert.equal(paused.dataPaused, 'true');
  assert.equal(paused.animationState, 'paused');
  report.checks.push({
    check: 'background pause visibility handler',
    source: 'Explicit simulated visibilitychange in headless fixture',
    ...paused,
    actualOsBackgroundSchedulingClaimed: false,
  });
  await fixture.close();
  assert.deepEqual(report.errors, []);
  report.ok = true;
} finally {
  releaseImages?.();
  await fs.writeFile(
    path.join(directory, 'interaction-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  await browser.close();
}
console.log(`Runtime interaction checks: ${report.checks.length} passed.`);
