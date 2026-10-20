import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const root = process.cwd();
const require = createRequire(path.join(root, 'web/package.json'));
const { _electron: electron } = require('playwright');
const executablePath = createRequire(path.join(root, 'package.json'))(
  'electron',
);
const directory = path.join(root, 'docs/design/yanling-protocol/integration');
const baselineRef = '001c5db';
const { stdout: baselineSource } = await promisify(execFile)(
  'git',
  ['show', `${baselineRef}:electron/src/main/index.ts`],
  { cwd: root, encoding: 'utf8', maxBuffer: 1024 * 1024 },
);
await createRequire(path.join(root, 'package.json'))('esbuild').build({
  stdin: {
    contents: baselineSource,
    loader: 'ts',
    resolveDir: path.join(root, 'electron/src/main'),
    sourcefile: 'index.ts',
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  external: ['electron'],
  outfile: path.join(root, 'electron/dist/main-baseline.cjs'),
});
const runtime = path.join(root, 'data/yanling-phase0-runtime/native');
const profile = path.join(runtime, 'appdata/Miniclaw');
await fs.mkdir(profile, { recursive: true });
await fs.mkdir(path.join(directory, 'screenshots'), { recursive: true });
const fixture = path.join(runtime, 'app');
await fs.mkdir(fixture, { recursive: true });
await fs.writeFile(
  path.join(fixture, 'package.json'),
  JSON.stringify({
    name: 'miniclaw-desktop',
    version: '1.0.0',
    main: path.join(directory, 'native-harness.cjs'),
  }),
);
const environment = { ...process.env };
delete environment.ELECTRON_RUN_AS_NODE;
const report = {
  source:
    'Native Electron with production compiled Main/Preload; hidden test-adapter window; isolated profile only',
  capturedAt: new Date().toISOString(),
  baselineRef,
  profileMode:
    'Only appData overridden; each real Main derives userData; guard before lock',
  checks: [],
  screenshots: [],
};
const args = (main) => [
  fixture,
  `--test-app-data=${path.join(runtime, 'appdata')}`,
  `--test-main=${path.join(root, 'electron/dist', main)}`,
  '--server-url=http://127.0.0.1:3107',
  '--renderer-url=http://127.0.0.1:5173',
  '--disable-background-timer-throttling',
];
let desktop;
try {
  await fs.writeFile(
    path.join(profile, 'window-state.json'),
    JSON.stringify({
      x: 40,
      y: 40,
      width: 1180,
      height: 800,
      isMaximized: false,
    }),
  );
  desktop = await electron.launch({
    executablePath,
    args: args('main-baseline.cjs'),
    env: environment,
    timeout: 30000,
  });
  let page = await desktop.firstWindow();
  await page.waitForURL('**/login');
  const before = await desktop.evaluate(({ app, BrowserWindow }) => ({
    name: app.getName(),
    userData: app.getPath('userData'),
    bounds: BrowserWindow.getAllWindows()[0].getNormalBounds(),
  }));
  const beforeConfig = await page.evaluate(() =>
    window.miniclawDesktop.getConfig(),
  );
  assert.equal(before.name, 'Miniclaw');
  assert.equal(path.resolve(before.userData), profile);
  await desktop.close();
  desktop = null;
  const savedBefore = JSON.parse(
    await fs.readFile(path.join(profile, 'window-state.json'), 'utf8'),
  );
  desktop = await electron.launch({
    executablePath,
    args: args('main.cjs'),
    env: environment,
    timeout: 30000,
  });
  page = await desktop.firstWindow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForURL('**/login');
  await page.getByLabel('用户名', { exact: true }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((image) => {
        image.loading = 'eager';
        return image.decode().catch(() => {});
      }),
    ),
  ); // Hidden-window adapter: finish real image requests before capture.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  const after = await desktop.evaluate(({ app, BrowserWindow, Menu }) => ({
    name: app.getName(),
    userData: app.getPath('userData'),
    bounds: BrowserWindow.getAllWindows()[0].getNormalBounds(),
    menu: Menu.getApplicationMenu().items.map((item) => item.label),
    secure:
      BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences(),
  }));
  const afterConfig = await page.evaluate(() =>
    window.miniclawDesktop.getConfig(),
  );
  const images = await page.evaluate(() =>
    [...document.images].map((image) => ({
      path: new URL(image.currentSrc).pathname,
      width: image.naturalWidth,
    })),
  );
  assert.ok(images.every((image) => image.width > 0));
  report.checks.push({ check: 'native image decoding', images });
  assert.equal(after.name, '言灵序列');
  assert.equal(after.userData, before.userData);
  assert.equal(after.bounds.width, savedBefore.width);
  assert.equal(after.bounds.height, savedBefore.height);
  assert.equal(afterConfig.serverUrl, beforeConfig.serverUrl);
  assert.equal(afterConfig.rendererUrl, beforeConfig.rendererUrl);
  assert.equal(afterConfig.appName, '言灵序列');
  assert.equal(after.secure.contextIsolation, true);
  assert.equal(after.secure.nodeIntegration, false);
  assert.equal(after.secure.sandbox, true);
  report.checks.push({
    check: 'upgrade compatibility',
    before: { ...before, config: beforeConfig },
    after: {
      name: after.name,
      userData: after.userData,
      bounds: after.bounds,
      menu: after.menu,
      config: afterConfig,
    },
    windowStateRestored: true,
    preloadBridge: true,
    securityPreserved: true,
  });
  const captureNative = async (name) => {
    const png = await desktop.evaluate(async ({ BrowserWindow }) =>
      Array.from(
        (
          await BrowserWindow.getAllWindows()[0].webContents.capturePage(
            undefined,
            { stayHidden: true, stayAwake: true },
          )
        ).toPNG(),
      ),
    );
    await fs.writeFile(
      path.join(directory, 'screenshots', name),
      Buffer.from(png),
    );
    report.screenshots.push(name);
  };
  await captureNative('native-login.png');
  await desktop.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].webContents.setZoomFactor(2),
  );
  await page
    .getByRole('button', { name: '登录', exact: true })
    .scrollIntoViewIfNeeded();
  const zoomed = await page
    .getByRole('button', { name: '登录', exact: true })
    .boundingBox();
  const viewportHeight = await page.evaluate(() => innerHeight);
  assert.ok(zoomed.y >= 0 && zoomed.y + zoomed.height <= viewportHeight);
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  // Hidden windows can retain an old compositor surface on the first capture.
  await desktop.evaluate(async ({ BrowserWindow }) => {
    await BrowserWindow.getAllWindows()[0].webContents.capturePage(undefined, {
      stayHidden: true,
      stayAwake: true,
    });
  });
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  await captureNative('native-zoom-200.png');
  await desktop.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].webContents.setZoomFactor(1),
  );
  report.checks.push({
    check: 'native 200% page zoom',
    submitReachable: true,
    zoomRestored: 1,
  });
  await desktop.evaluate(({ app }) => {
    globalThis.__secondInstances = 0;
    app.on('second-instance', () => globalThis.__secondInstances++);
  });
  const second = spawn(executablePath, args('main.cjs'), {
    env: environment,
    windowsHide: true,
    stdio: 'ignore',
  });
  const exited = await new Promise((resolve) => {
    const timeout = setTimeout(() => {
      second.kill();
      resolve(false);
    }, 10000);
    second.once('exit', (code) => {
      clearTimeout(timeout);
      resolve(code === 0);
    });
  });
  assert.equal(
    exited,
    true,
    'second process should exit under the same profile lock',
  );
  const instances = await desktop.evaluate(() => globalThis.__secondInstances);
  assert.equal(instances, 1);
  report.checks.push({
    check: 'single instance',
    secondProcessExited: true,
    eventCount: instances,
  });
  await page.context().setOffline(true);
  await page
    .evaluate(() => {
      void window.miniclawDesktop.retry();
    })
    .catch(() => {});
  await page.getByRole('heading', { name: '服务未连接' }).waitFor();
  await captureNative('native-offline.png');
  await page.context().setOffline(false);
  await page.getByRole('button', { name: '重试连接' }).click();
  await page.waitForURL('**/login');
  await page.getByLabel('用户名', { exact: true }).waitFor();
  report.checks.push({
    check: 'offline fallback and retry',
    restoredRoute: '/login',
    retryBridge: true,
  });
  await desktop.close();
  desktop = null;
  const stateAfter = JSON.parse(
    await fs.readFile(path.join(profile, 'window-state.json'), 'utf8'),
  );
  assert.equal(stateAfter.width, savedBefore.width);
  assert.equal(stateAfter.height, savedBefore.height);
  report.checks.push({
    check: 'window state persists',
    width: stateAfter.width,
    height: stateAfter.height,
  });
  report.ok = true;
} finally {
  if (desktop) await desktop.close();
  await fs.writeFile(
    path.join(directory, 'native-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
}
console.log(
  `Native checks: ${report.checks.length} passed; ${report.screenshots.length} screenshots.`,
);
