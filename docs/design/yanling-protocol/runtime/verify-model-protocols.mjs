import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { PROVIDER_FAILURE_USER_NOTICE } from '../../../../dist/provider-failure.js';

const root = process.cwd();
const { chromium } = createRequire(path.join(root, 'web/package.json'))(
  'playwright',
);
const output = path.join(root, 'docs/design/yanling-protocol/runtime');
const base = 'http://127.0.0.1:3107';
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const report = {
  checks: [],
  errors: [],
  source:
    'Live production UI; save and error events are intercepted fixtures. No credentials or provider data are changed.',
};
try {
  const context = await browser.newContext({
    storageState: path.join(
      root,
      'data/yanling-phase0-runtime/admin-state.json',
    ),
    viewport: { width: 1440, height: 1050 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  await page.route(`${base}/api/**`, (route) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(route.request().method()))
      return route.continue();
    return route.abort();
  });
  await page.goto(`${base}/settings?tab=claude`, { waitUntil: 'networkidle' });
  assert.equal(await page.title(), '言灵序列');
  await page.getByRole('button', { name: '编辑', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  assert.equal(await dialog.locator('#provider-api-protocol').count(), 0); // Existing official config remains official.
  await dialog.getByRole('button', { name: '取消', exact: true }).click();
  await page.getByRole('button', { name: '添加模型配置', exact: true }).click();
  await dialog.waitFor();
  const protocol = dialog.getByLabel('接口协议', { exact: true });
  assert.equal(await protocol.inputValue(), 'openai-completions');
  assert.equal(await protocol.locator('option').count(), 3);
  assert.equal(
    await dialog.getByText('系统预填 Claude Code 运行环境').count(),
    0,
  );
  await dialog
    .locator('#provider-base-url')
    .fill('https://gateway.example.test/v1');
  await dialog.locator('#provider-model-id').fill('vendor/model-v1');
  await dialog.locator('#provider-api-key').fill('fixture-key');
  await page.screenshot({
    path: path.join(output, 'screenshots/model-protocols-live.png'),
  });
  await protocol.selectOption('openai-responses');
  await protocol.selectOption('anthropic-messages');
  await dialog.getByText('系统预填 Claude Code 运行环境').waitFor();
  await protocol.selectOption('openai-completions');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: path.join(output, 'screenshots/model-protocols-390.png'),
  });
  assert.ok(
    await dialog.evaluate(
      (el) => el.getBoundingClientRect().width <= window.innerWidth,
    ),
  );
  await page.setViewportSize({ width: 1440, height: 1050 });
  let saved;
  await page.route(`${base}/api/config/claude/providers`, (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    saved = route.request().postDataJSON();
    return route.fulfill({
      status: 201,
      json: { id: 'fixture-unsaved', ...saved },
    });
  });
  await dialog.getByRole('button', { name: '创建', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(saved.apiProtocol, 'openai-completions');
  assert.equal(saved.anthropicModel, 'vendor/model-v1');
  assert.equal(saved.anthropicBaseUrl, 'https://gateway.example.test/v1');
  report.checks.push(
    'Existing provider preserved; new default and all three protocols; opaque model ID; intercepted save; 390px layout',
  );

  // Only this test page receives the notice. It never enters server history.
  let socket;
  await page.routeWebSocket('**/ws', (ws) => {
    socket = ws;
  });
  await page.goto(`${base}/chat/main`, { waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: '消息草稿' }).waitFor();
  socket.send(
    JSON.stringify({
      type: 'new_message',
      chatJid: 'web:main',
      message: {
        id: 'fixture-auth-failure-visible',
        chat_jid: 'web:main',
        sender: 'miniclaw-agent',
        sender_name: 'Miniclaw',
        content: PROVIDER_FAILURE_USER_NOTICE,
        timestamp: new Date().toISOString(),
        is_from_me: true,
        source_kind: 'sdk_final',
        finalization_reason: 'error',
      },
    }),
  );
  socket.send(
    JSON.stringify({
      type: 'stream_event',
      chatJid: 'web:main',
      event: { eventType: 'status', statusText: 'idle' },
    }),
  );
  await page.getByText(PROVIDER_FAILURE_USER_NOTICE, { exact: true }).waitFor();
  await page.screenshot({
    path: path.join(output, 'screenshots/fixture-auth-failure-visible.png'),
  });
  report.checks.push(
    'Provider failure notice renders from a controlled WebSocket event',
  );
  const setup = await context.newPage();
  setup.on('pageerror', (error) => report.errors.push(error.message));
  await setup.route(`${base}/api/**`, (route) =>
    ['GET', 'HEAD', 'OPTIONS'].includes(route.request().method())
      ? route.continue()
      : route.abort(),
  );
  let setupSaved;
  await setup.route(`${base}/api/auth/me`, async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    await route.fulfill({
      response,
      json: {
        ...body,
        setupStatus: {
          ...body.setupStatus,
          needsSetup: !setupSaved,
          claudeConfigured: !!setupSaved,
          providerSetupSkipped: false,
        },
      },
    });
  });
  await setup.route(`${base}/api/config/claude/providers`, (route) => {
    if (route.request().method() !== 'POST') return route.fallback();
    setupSaved = route.request().postDataJSON();
    return route.fulfill({
      status: 201,
      json: { id: 'fixture-setup-unsaved', ...setupSaved },
    });
  });
  await setup.goto(`${base}/setup/providers`, { waitUntil: 'networkidle' });
  assert.equal(
    await setup.getByLabel('接口协议', { exact: true }).inputValue(),
    'openai-completions',
  );
  await setup
    .getByPlaceholder('https://api.example.com/v1', { exact: true })
    .fill('https://gateway.example.test/v1');
  await setup
    .getByPlaceholder('服务提供的模型 ID，例如 vendor/model', { exact: true })
    .fill('vendor/model-v1');
  await setup
    .getByPlaceholder('输入模型服务 API 密钥', { exact: true })
    .fill('fixture-key');
  await setup.getByRole('button', { name: '保存并进入后台' }).click();
  await setup.waitForURL('**/settings?tab=claude');
  assert.equal(setupSaved.apiProtocol, 'openai-completions');
  assert.equal(setupSaved.anthropicModel, 'vendor/model-v1');
  report.checks.push(
    'First-run setup defaults to generic API and submits the selected protocol with an intercepted save',
  );
  assert.deepEqual(report.errors, []);
  await context.close();
} finally {
  await browser.close();
  await fs.writeFile(
    path.join(output, 'model-protocols-report.json'),
    JSON.stringify(report, null, 2) + '\n',
  );
}
console.log(JSON.stringify(report));
