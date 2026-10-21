// Captures the unmodified application against a disposable, empty backend.
// Creates synthetic users only after verifying the backend is uninitialized.
// Authentication state stays under the ignored runtime directory, never here.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '../../../..');
const require = createRequire(path.join(root, 'web/package.json'));
const { chromium } = require('playwright');
const frontend = 'http://127.0.0.1:5173';
const backend = 'http://127.0.0.1:3107';
const runtime = path.join(root, 'data/yanling-phase0-runtime');
const output = path.join(directory, 'runtime');
const resume = process.argv.includes('--resume');
if (!resume && !process.argv.includes('--initialize-isolated')) {
  throw new Error(
    'First run requires --initialize-isolated; this creates synthetic users in the disposable backend.',
  );
}
const marker = JSON.parse(
  await fs.readFile(path.join(runtime, 'backend-process.json'), 'utf8'),
);
assert.equal(
  path.resolve(marker.cwd),
  path.resolve(runtime),
  'Unexpected backend runtime directory.',
);
assert.equal(marker.port, 3107, 'Unexpected backend port.');
await fs.mkdir(output, { recursive: true });
const report = {
  capturedOn: '2026-10-18',
  source: 'real frontend + real isolated backend; no response mocks',
  frontend,
  backend,
  viewport: [1440, 960],
  modelConfigured: false,
  modelInvoked: false,
  channelConnected: false,
  screenshots: [],
  checks: [],
  pageErrors: [],
  failedResponses: [],
  consoleErrors: [],
};
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});

async function request(context, method, route, body, expected) {
  const response = await context.request[method](
    `${backend}${route}`,
    body ? { data: body } : {},
  );
  assert.equal(
    response.status(),
    expected,
    `${method.toUpperCase()} ${route}: ${response.status()}`,
  );
  report.checks.push({
    method: method.toUpperCase(),
    route,
    expected,
    actual: response.status(),
  });
  return response;
}

async function context(storage) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
    ...(storage ? { storageState: storage } : {}),
  });
  ctx.on('page', (page) => {
    page.on('pageerror', (error) =>
      report.pageErrors.push({
        route: new URL(page.url()).pathname,
        message: error.message,
      }),
    );
    page.on('console', (message) => {
      if (message.type() === 'error')
        report.consoleErrors.push({
          route: new URL(page.url()).pathname,
          message: message.text().slice(0, 400),
        });
    });
    page.on('response', (response) => {
      const url = new URL(response.url());
      if (response.status() >= 400 && url.hostname === '127.0.0.1') {
        report.failedResponses.push({
          path: url.pathname,
          status: response.status(),
        });
      }
    });
  });
  return ctx;
}

async function capture(page, route, name, role) {
  await page.goto(`${frontend}${route}`, {
    waitUntil: 'networkidle',
    timeout: 30_000,
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) => image.decode().catch(() => {})),
    );
  });
  const details = await page.evaluate(() => ({
    actualRoute: location.pathname + location.search,
    title: document.title,
    viewport: [innerWidth, innerHeight],
    overflow: document.documentElement.scrollWidth > innerWidth,
    missingImages: [...document.images]
      .filter((image) => !image.complete || !image.naturalWidth)
      .map((image) => new URL(image.src).pathname),
    headings: [...document.querySelectorAll('h1,h2')].map(
      (node) => node.textContent,
    ),
  }));
  await page.screenshot({ path: path.join(output, `${name}.png`) });
  report.screenshots.push({
    file: `${name}.png`,
    requestedRoute: route,
    role,
    ...details,
  });
  await fs.writeFile(
    path.join(output, 'report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  console.log(`Captured ${name}: ${details.actualRoute}`);
  assert.equal(details.overflow, false, `${route}: page overflow`);
  assert.deepEqual(details.missingImages, [], `${route}: image decoding`);
}

try {
  const adminState = path.join(runtime, 'admin-state.json');
  const admin = await context(resume ? adminState : undefined);
  const page = await admin.newPage();
  if (!resume) {
    const status = await request(
      admin,
      'get',
      '/api/auth/status',
      undefined,
      200,
    );
    assert.equal(
      (await status.json()).initialized,
      false,
      'Refusing to initialize a nonempty backend.',
    );
    await capture(page, '/setup', 'setup-1440', 'anonymous');
    await request(
      admin,
      'post',
      '/api/auth/setup',
      {
        username: 'phase0_admin',
        password: `Aa1!${randomBytes(18).toString('base64url')}`,
      },
      201,
    );
    await admin.storageState({ path: adminState });
    await capture(
      page,
      '/setup/providers',
      'provider-onboarding-1440',
      'admin-unconfigured',
    );
    // This is the application's real "set up later" path, not fake model config.
    await request(
      admin,
      'put',
      '/api/config/system',
      { providerSetupSkipped: true },
      200,
    );
  }
  const me = await request(admin, 'get', '/api/auth/me', undefined, 200);
  const adminUser = await me.json();
  assert.equal(adminUser.user.username, 'phase0_admin');
  assert.equal(adminUser.setupStatus.claudeConfigured, false);
  assert.equal(adminUser.setupStatus.providerSetupSkipped, true);
  const screens = [
    ['/chat', 'workbench-1440'],
    ['/agent-profiles', 'agents-1440'],
    ['/tasks', 'tasks-1440'],
    ['/memory', 'memory-1440'],
    ['/capabilities/skills', 'skills-1440'],
    ['/capabilities/mcp', 'mcp-1440'],
    ['/capabilities/plugins', 'plugins-1440'],
    ['/settings?tab=claude', 'models-1440'],
    ['/settings?tab=preferences', 'preferences-1440'],
    ['/usage', 'usage-1440'],
    ['/billing', 'billing-1440'],
    ['/monitor', 'monitor-1440'],
    ['/users', 'users-1440'],
  ];
  for (const [route, name] of screens)
    await capture(page, route, name, 'admin');
  const groups = await request(admin, 'get', '/api/groups', undefined, 200);
  const serializedGroups = JSON.stringify(await groups.json());
  assert.ok(
    serializedGroups.includes('main'),
    'Expected actual admin Home workspace.',
  );
  const memberPassword = `Aa1!${randomBytes(18).toString('base64url')}`;
  const createdMember = await request(
    admin,
    'post',
    '/api/admin/users',
    {
      username: `phase0_member_${Date.now().toString(36)}`,
      password: memberPassword,
      display_name: '隔离基线成员',
      role: 'member',
      permissions: [],
      must_change_password: false,
    },
    201,
  );
  const users = await request(admin, 'get', '/api/admin/users', undefined, 200);
  const userData = await users.json();
  const { user: memberUser } = await createdMember.json();
  assert.ok(
    userData.users.some((user) => user.id === memberUser.id),
    'Expected the newly created synthetic member.',
  );
  const member = await context();
  const memberPage = await member.newPage();
  await capture(
    memberPage,
    '/login',
    'login-live-1440',
    'anonymous-initialized',
  );
  await memberPage.getByLabel('用户名').fill(memberUser.username);
  await memberPage.getByLabel('密码', { exact: true }).fill(memberPassword);
  const login = memberPage.waitForResponse(
    (response) => new URL(response.url()).pathname === '/api/auth/login',
  );
  await memberPage.getByRole('button', { name: '登录', exact: true }).click();
  assert.equal((await login).status(), 200, 'Real login form must succeed.');
  await memberPage.waitForURL('**/chat');
  report.checks.push({ operation: 'member real login form', result: 'passed' });
  await capture(
    memberPage,
    '/chat',
    'member-workbench-1440',
    'member-no-admin-permissions',
  );
  await capture(
    memberPage,
    '/users',
    'member-restricted-1440',
    'member-no-admin-permissions',
  );
  assert.equal(
    new URL(memberPage.url()).pathname,
    '/chat',
    'Restricted users page must redirect.',
  );
  await request(member, 'get', '/api/admin/users', undefined, 403);
  await request(member, 'get', '/api/config/system', undefined, 403);
  await capture(
    memberPage,
    '/settings?tab=preferences',
    'member-preferences-1440',
    'member-no-admin-permissions',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await capture(page, '/chat', 'workbench-390', 'admin');
  await capture(page, '/chat/main', 'workbench-session-390', 'admin');
  await capture(page, '/settings?tab=preferences', 'preferences-390', 'admin');
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.evaluate(() => localStorage.setItem('miniclaw-theme', 'dark'));
  await capture(page, '/chat', 'workbench-dark-1440', 'admin');
  await capture(
    page,
    '/settings?tab=preferences',
    'preferences-dark-1440',
    'admin',
  );
  assert.deepEqual(report.pageErrors, [], 'Unexpected browser runtime errors.');
  report.result = 'completed';
  console.log(
    `Completed ${report.screenshots.length} screenshots and ${report.checks.length} checks.`,
  );
} finally {
  await fs.writeFile(
    path.join(output, 'report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
  await browser.close();
}
