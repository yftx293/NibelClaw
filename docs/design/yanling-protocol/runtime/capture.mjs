// Production renderer + verified isolated backend. No successful write mocks.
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
const origin = 'http://127.0.0.1:3107';
const marker = JSON.parse(
  await fs.readFile(path.join(runtime, 'backend-process.json'), 'utf8'),
);
assert.equal(path.resolve(marker.cwd), runtime);
assert.equal(marker.port, 3107);
const state = JSON.parse(
  await fs.readFile(path.join(runtime, 'admin-state.json'), 'utf8'),
);
const conversation = JSON.parse(
  await fs.readFile(path.join(directory, 'fixtures/conversation.json'), 'utf8'),
);
await fs.mkdir(path.join(directory, 'screenshots'), { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const admin = await browser.newContext({ storageState: state });
const me = await (await admin.request.get(origin + '/api/auth/me')).json();
assert.equal(me.user.username, 'phase0_admin');
assert.equal(me.setupStatus.claudeConfigured, false);
const billingResponse = await admin.request.get(
  origin + '/api/billing/admin/config',
);
assert.equal(billingResponse.status(), 200);
const billing = await billingResponse.json();
const billingWasEnabled = billing.enabled;
assert.equal(typeof billingWasEnabled, 'boolean');
const supplement = process.argv.includes('--supplement');
const report = supplement
  ? JSON.parse(
      await fs.readFile(path.join(directory, 'capture-report.json'), 'utf8'),
    )
  : {
      capturedAt: new Date().toISOString(),
      origin,
      renderer: 'Production web/dist',
      modelInvoked: false,
      screenshots: [],
      pageErrors: [],
      responses: [],
      writes: [],
      checks: [],
    };
delete report.ok;
async function api(method, url, data, expected = 200) {
  const response = await admin.request[method](
    origin + url,
    data ? { data } : {},
  );
  report.writes.push({
    source: 'real isolated API',
    method,
    path: url,
    status: response.status(),
  });
  assert.equal(response.status(), expected);
  return response;
}
async function capture(
  name,
  route,
  {
    width = 1440,
    height = 960,
    theme = 'dark',
    anonymous = false,
    fixture = false,
    action,
    storage = state,
    expectedRoute = route === '/register' ? '/login' : route.split('?')[0],
  } = {},
) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce',
    storageState: { cookies: anonymous ? [] : storage.cookies, origins: [] },
  });
  await context.addInitScript((theme) => {
    localStorage.setItem('miniclaw-theme', theme);
    localStorage.setItem('yanling-motion', 'reduced');
  }, theme);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', (error) =>
    report.pageErrors.push({ name, message: error.message }),
  );
  page.on('response', (response) => {
    if (response.status() >= 400)
      report.responses.push({
        name,
        path: new URL(response.url()).pathname,
        status: response.status(),
      });
  });
  page.on('request', (request) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method()))
      report.writes.push({
        source: 'page',
        name,
        method: request.method(),
        path: new URL(request.url()).pathname,
      });
  });
  if (fixture === 'initialization') {
    await page.route(origin + '/api/auth/status', (route) => {
      assert.equal(route.request().method(), 'GET');
      return route.fulfill({ json: { initialized: false } });
    });
  } else if (fixture) {
    await page.route(origin + '/api/groups/web%3Amain/messages?*', (route) => {
      assert.equal(route.request().method(), 'GET');
      return route.fulfill({
        json: { messages: conversation.messages, hasMore: false },
      });
    });
    await page.route(origin + '/api/groups/web%3Amain/files?*', (route) => {
      assert.equal(route.request().method(), 'GET');
      return route.fulfill({
        json: {
          files: [
            {
              name: '验收示例.md',
              path: '验收示例.md',
              type: 'file',
              size: 600,
              modifiedAt: '2026-10-20T10:00:00Z',
              isSystem: false,
            },
          ],
          currentPath: '',
        },
      });
    });
    await page.route(
      origin + '/api/groups/web%3Amain/files/content/**',
      (route) => {
        assert.equal(route.request().method(), 'GET');
        return route.fulfill({
          json: {
            content:
              '# 隔离文件预览\n\n此文件只来自只读 GET fixture，不证明真实模型生成文件。',
            editable: true,
          },
        });
      },
    );
  }
  try {
    await page.goto(origin + route, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.title.includes('言灵序列'));
    assert.equal(
      new URL(page.url()).pathname,
      expectedRoute,
      `${name}: unexpected redirect`,
    );
    if (route === '/register')
      assert.equal(new URL(page.url()).searchParams.get('tab'), 'register');
    await page.evaluate(() => document.fonts.ready);
    if (fixture)
      await page.evaluate(() => {
        const label = document.createElement('div');
        label.textContent = '隔离 GET 状态示例 · 非模型输出';
        label.style.cssText =
          'position:fixed;bottom:2px;right:10px;z-index:100;pointer-events:none;font:11px system-ui;color:#c4a46a;background:#101418;padding:2px 6px';
        document.body.append(label);
      });
    if (action) await action(page);
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images]
          .filter((image) => image.getBoundingClientRect().width > 0)
          .map((image) => image.decode().catch(() => {})),
      );
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });
    const metrics = await page.evaluate(() => ({
      title: document.title,
      actualRoute: location.pathname + location.search,
      overflow: document.documentElement.scrollWidth > innerWidth,
      brokenImages: [...document.images]
        .filter(
          (image) =>
            image.getBoundingClientRect().width > 0 && !image.naturalWidth,
        )
        .map((image) => new URL(image.currentSrc).pathname),
      headings: [...document.querySelectorAll('h1,h2')].map(
        (node) => node.textContent,
      ),
      scrollRoots: [
        ...document.querySelectorAll(
          'main,.auth-shell,[data-message-scroll-root]',
        ),
      ].map((node) => ({
        height: node.clientHeight,
        scrollHeight: node.scrollHeight,
      })),
    }));
    assert.equal(metrics.overflow, false, `${name}: root overflow`);
    assert.deepEqual(metrics.brokenImages, [], `${name}: images failed`);
    await page.screenshot({
      path: path.join(directory, 'screenshots', name + '.png'),
    });
    report.screenshots.push({
      name,
      route,
      source: fixture
        ? `Production full app + isolated GET ${fixture === 'initialization' ? 'initialization status' : 'message/file'} fixture; no model output`
        : 'Production full app + real isolated backend; no response mocks',
      width,
      height,
      theme,
      ...metrics,
    });
    await fs.writeFile(
      path.join(directory, 'capture-report.json'),
      JSON.stringify(report, null, 2) + '\n',
    );
    console.log(name);
  } finally {
    await context.close();
  }
}
try {
  if (supplement) {
    report.supplementedAt = new Date().toISOString();
    await capture('fixture-initialization', '/setup', {
      anonymous: true,
      fixture: 'initialization',
    });
    await api('put', '/api/config/system', { providerSetupSkipped: false });
    try {
      await capture('providers-missing-model', '/setup/providers');
    } finally {
      await api('put', '/api/config/system', {
        providerSetupSkipped: me.setupStatus.providerSetupSkipped,
      });
    }
  } else {
    for (const [name, route, anonymous] of [
      ['login', '/login', true],
      ['register', '/register', true],
      ['workbench', '/chat/main'],
      ['agents', '/agent-profiles'],
      ['skills', '/capabilities/skills'],
      ['mcp', '/capabilities/mcp'],
      ['plugins', '/capabilities/plugins'],
      ['memory', '/memory'],
      ['tasks', '/tasks'],
      ['usage', '/usage'],
      ['monitor', '/monitor'],
      ['users', '/users'],
      ['channels', '/setup/channels'],
    ])
      await capture(name + '-dark', route, { anonymous });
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
      await capture('settings-' + tab, '/settings?tab=' + tab);
    for (const [name, route, anonymous] of [
      ['login', '/login', true],
      ['workbench', '/chat/main'],
      ['settings', '/settings?tab=preferences'],
    ])
      await capture(name + '-light', route, { anonymous, theme: 'light' });
    for (const [name, route, anonymous] of [
      ['login', '/login', true],
      ['workbench', '/chat/main'],
      ['agents', '/agent-profiles'],
      ['skills', '/capabilities/skills'],
      ['memory', '/memory'],
      ['tasks', '/tasks'],
      ['settings', '/settings?tab=preferences'],
    ])
      await capture(name + '-390', route, {
        anonymous,
        width: 390,
        height: 844,
      });
    for (const [name, tab] of [
      ['invites', '邀请码'],
      ['audit', '审计日志'],
    ])
      await capture('users-' + name, '/users', {
        action: (page) => page.getByRole('tab', { name: tab }).click(),
      });
    await api('put', '/api/billing/admin/config', { enabled: true });
    try {
      await capture('billing-enabled', '/billing');
    } finally {
      await api('put', '/api/billing/admin/config', {
        enabled: billingWasEnabled,
      });
    }
    const readTop = async (page) => {
      await page.locator('[data-message-scroll-root]').hover();
      await page.mouse.wheel(0, -6000);
      await page.waitForFunction(
        () =>
          document.querySelector('[data-message-scroll-root]').scrollTop === 0,
      );
    };
    await capture('fixture-conversation', '/chat/main', {
      fixture: true,
      action: readTop,
    });
    await capture('fixture-conversation-light', '/chat/main', {
      fixture: true,
      theme: 'light',
      action: readTop,
    });
    await capture('fixture-conversation-390', '/chat/main', {
      fixture: true,
      width: 390,
      height: 844,
      action: readTop,
    });
    await capture('fixture-files', '/chat/main', {
      fixture: true,
      width: 1024,
      height: 768,
      action: async (page) => {
        await page.getByRole('button', { name: '展开上下文面板' }).click();
        await page.getByRole('heading', { name: '当前上下文文件' }).waitFor();
      },
    });
    await capture('fixture-file-preview', '/chat/main', {
      fixture: true,
      width: 1024,
      height: 768,
      action: async (page) => {
        await page.getByRole('button', { name: '展开上下文面板' }).click();
        await page.getByRole('heading', { name: '当前上下文文件' }).waitFor();
        await page.getByRole('button', { name: /验收示例\.md/ }).click();
        await page.getByRole('heading', { name: '隔离文件预览' }).waitFor();
      },
    });
    for (const kind of ['member', 'password']) {
      const storage = JSON.parse(
        await fs.readFile(
          path.join(runtime, `pages-${kind}-state.json`),
          'utf8',
        ),
      );
      await capture(kind + '-restricted-users', '/users', {
        storage,
        expectedRoute: kind === 'member' ? '/chat' : '/settings',
      });
      const restricted = await browser.newContext({ storageState: storage });
      try {
        for (const url of ['/api/admin/users', '/api/config/system']) {
          const response = await restricted.request.get(origin + url);
          assert.equal(response.status(), 403);
          report.checks.push({
            check: 'actual permission rejection',
            kind,
            path: url,
            status: response.status(),
          });
        }
      } finally {
        await restricted.close();
      }
    }
  }
  assert.deepEqual(report.pageErrors, []);
  const unexpected = report.responses.filter(
    (row) =>
      !(row.status === 401 && row.path === '/api/auth/me') &&
      !(
        row.name === 'password-restricted-users' &&
        row.status === 403 &&
        row.path === '/api/billing/status'
      ),
  );
  assert.deepEqual(unexpected, [], 'Unexpected HTTP errors');
  assert.equal(
    report.writes.filter(
      (row) =>
        row.source === 'page' &&
        !(
          row.method === 'POST' &&
          /^\/api\/agent-profiles\/[^/]+\/effective-capabilities$/.test(
            row.path,
          )
        ),
    ).length,
    0,
    'Only existing capability resolution POST allowed; no page mutations',
  );
  report.ok = true;
} finally {
  await fs.writeFile(
    path.join(directory, 'capture-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  await admin.close();
  await browser.close();
}
console.log(
  `Captured ${report.screenshots.length} verified production screenshots.`,
);
