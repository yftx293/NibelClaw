import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const root = process.cwd();
const { chromium } = createRequire(path.join(root, 'web/package.json'))(
  'playwright',
);
const directory = path.join(root, 'docs/design/yanling-protocol/delivery');
await fs.mkdir(path.join(directory, 'screenshots'), { recursive: true });
const report = {
  origin: 'http://127.0.0.1:3000',
  cwd: root,
  mocked: false,
  checks: [],
  errors: [],
  screenshots: [],
  realModelRequested: process.argv.includes('--real-model'),
};
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
try {
  const context = await browser.newContext({
    storageState: path.join(root, 'data/local-browser-state.json'),
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  const me = await (
    await context.request.get(report.origin + '/api/auth/me')
  ).json();
  assert.equal(me.appearance.appName, 'NibelClaw');
  const providers = await (
    await context.request.get(report.origin + '/api/config/claude/providers')
  ).json();
  const selected = providers.providers.find(
    (item) => item.id === providers.defaultProviderId,
  );
  assert.equal(selected.anthropicModel, 'kimi-k2.6');
  assert.equal(selected.apiProtocol, 'openai-completions');
  report.checks.push(
    'Existing authentication, product name and working model configuration preserved',
  );
  await page.goto(report.origin + '/chat/main', { waitUntil: 'networkidle' });
  assert.equal(await page.title(), 'NibelClaw');
  assert.equal(
    await page.locator('[data-brand-name]').textContent(),
    'NibelClaw',
  );
  if (report.realModelRequested) {
    const started = Date.now();
    await page
      .getByRole('textbox', { name: '消息草稿' })
      .fill(
        '更名验证：请只回复“NibelClaw 本地运行正常”。不要调用工具，也不要读取或修改文件。',
      );
    const submitted = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/messages') &&
        response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: '发送消息', exact: true }).click();
    assert.equal((await submitted).status(), 200);
    let answer;
    while (Date.now() - started < 120000) {
      const data = await (
        await context.request.get(
          report.origin + '/api/groups/web%3Amain/messages',
        )
      ).json();
      answer = data.messages?.find(
        (item) =>
          item.is_from_me &&
          Date.parse(item.timestamp) >= started &&
          item.content,
      );
      if (answer) break;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    assert.ok(answer?.content.includes('NibelClaw 本地运行正常'));
    assert.equal(answer.finalization_reason, 'completed');
    report.realModel = {
      model: selected.anthropicModel,
      reply: answer.content,
      replyId: answer.id,
      elapsedMs: Date.now() - started,
      finalizationReason: answer.finalization_reason,
    };
    await page
      .getByText('NibelClaw 本地运行正常', { exact: false })
      .last()
      .waitFor();
    report.checks.push(
      'Actual model response stored and visible after identity update',
    );
  }
  async function capture(name) {
    await page.screenshot({
      path: path.join(directory, 'screenshots', name + '.png'),
    });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    report.screenshots.push(name + '.png');
  }
  await capture('workbench-1440');
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('workbench-390');
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(report.origin + '/settings?tab=appearance', {
    waitUntil: 'networkidle',
  });
  await capture('appearance-1440');
  await page.goto(report.origin + '/skills', { waitUntil: 'networkidle' });
  await capture('skills-1440');
  await page.goto(report.origin + '/settings?tab=about', {
    waitUntil: 'networkidle',
  });
  assert.equal(
    await page
      .locator('a[href="https://github.com/yftx293/NibelClaw"]')
      .count(),
    1,
  );
  await capture('about-1440');
  const publicContext = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
  });
  const login = await publicContext.newPage();
  login.on('pageerror', (error) => report.errors.push(error.message));
  await login.goto(report.origin + '/login', { waitUntil: 'networkidle' });
  assert.equal(await login.title(), 'NibelClaw');
  assert.equal(
    await login.getByRole('img', { name: 'NibelClaw', exact: true }).count(),
    1,
  );
  await login.screenshot({
    path: path.join(directory, 'screenshots/login-1440.png'),
  });
  report.screenshots.push('login-1440.png');
  await login.setViewportSize({ width: 390, height: 844 });
  await login.screenshot({
    path: path.join(directory, 'screenshots/login-390.png'),
  });
  report.screenshots.push('login-390.png');
  assert.ok(
    await login.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  const manifest = await (
    await context.request.get(report.origin + '/manifest.webmanifest')
  ).json();
  assert.equal(manifest.name, 'NibelClaw');
  assert.equal(manifest.id, './');
  report.checks.push(
    'Desktop and mobile layout; login, sidebar, About repository link and PWA identity',
  );
  assert.deepEqual(report.errors, []);
  await publicContext.close();
  await context.close();
} finally {
  await browser.close();
  await fs.writeFile(
    path.join(directory, 'live-report.json'),
    JSON.stringify(
      { ...report, checkedAt: new Date().toISOString() },
      null,
      2,
    ) + '\n',
  );
}
console.log(JSON.stringify(report));
