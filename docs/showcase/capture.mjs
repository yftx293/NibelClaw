import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Run from the repository root. Authentication and workspace metadata are
// local-only inputs under ignored data/; this script never exports cookies.
const root = process.cwd();
const { chromium } = createRequire(path.join(root, 'web/package.json'))(
  'playwright',
);
const origin = process.env.SHOWCASE_ORIGIN || 'http://127.0.0.1:3000';
const workspace = JSON.parse(
  await fs.readFile(
    path.join(root, 'data/readme-showcase-workspace.json'),
    'utf8',
  ),
);
const folder = path.join(root, 'docs/showcase/screenshots');
await fs.mkdir(folder, { recursive: true });
const report = {
  capturedAt: new Date().toISOString(),
  origin,
  source:
    'Actual local Backend and Web client; no mocked HTTP responses or substituted DOM',
  workspace: workspace.folder,
  screenshots: [],
  errors: [],
};
const reportPath = path.join(root, 'docs/showcase/capture-report.json');
if (!process.argv.includes('--run-task')) {
  try {
    const previous = JSON.parse(await fs.readFile(reportPath, 'utf8'));
    report.task = previous.task;
    const welcome = previous.screenshots.find(
      (item) => item.name === 'workspace.png',
    );
    if (welcome) report.screenshots.push(welcome);
  } catch {
    /* First capture. */
  }
}
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
try {
  const context = await browser.newContext({
    storageState:
      process.env.SHOWCASE_STORAGE_STATE ||
      path.join(root, 'data/readme-showcase-state.json'),
    viewport: { width: 1600, height: 1000 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    permissions: ['notifications'],
    colorScheme: 'dark',
  });
  await context.addInitScript(() => {
    if (!localStorage.getItem('miniclaw-theme'))
      localStorage.setItem('miniclaw-theme', 'dark');
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  const route = `${origin}/chat/${workspace.folder}${workspace.sessionId ? '?agent=' + workspace.sessionId : ''}`;
  async function ready() {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((img) => img.decode().catch(() => {})),
      );
    });
    await page.waitForTimeout(400);
  }
  async function capture(name) {
    await ready();
    assert.equal(await page.title(), 'NibelClaw');
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ path: path.join(folder, name + '.png') });
    report.screenshots.push({
      name: name + '.png',
      route: new URL(page.url()).pathname,
      viewport: page.viewportSize(),
    });
  }
  await page.goto(route, { waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: '消息草稿' }).waitFor();
  await fs.writeFile(
    path.join(root, 'data/readme-showcase-initial-snapshot.txt'),
    await page.locator('body').ariaSnapshot(),
  );
  const empty = page.locator('[data-hc-empty-state]');
  if (await empty.count()) {
    report.screenshots = report.screenshots.filter(
      (item) => item.name !== 'workspace.png',
    );
    await capture('workspace');
  }
  if (process.argv.includes('--run-task')) {
    const started = Date.now();
    const prompt =
      '读取 README.md，整理四步使用流程：构建、启动后台、打开桌面、连接项目。每步一句话，命令单独成行，不用表格。只读，不执行命令或修改文件。';
    await page.getByRole('textbox', { name: '消息草稿' }).fill(prompt);
    const submitted = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/messages') &&
        response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: '发送消息', exact: true }).click();
    assert.equal((await submitted).status(), 200);
    let answer;
    while (Date.now() - started < 180000) {
      const response = await context.request.get(
        `${origin}/api/groups/${encodeURIComponent(workspace.jid)}/messages${workspace.sessionId ? '?agentId=' + workspace.sessionId : ''}`,
      );
      assert.equal(response.status(), 200);
      const data = await response.json();
      answer = data.messages?.find(
        (item) =>
          item.is_from_me &&
          Date.parse(item.timestamp) >= started &&
          item.content,
      );
      if (answer?.finalization_reason === 'completed') break;
      if (
        answer?.finalization_reason === 'error' ||
        answer?.content.includes('⚠️')
      )
        throw new Error(
          'The showcase task did not complete; keep failed attempts out of presentation assets.',
        );
      await page.waitForTimeout(1500);
    }
    assert.equal(
      answer?.finalization_reason,
      'completed',
      'No completed model response',
    );
    assert.ok(answer.content.includes('npm start'));
    report.task = {
      prompt,
      reply: answer.content,
      replyId: answer.id,
      finalizationReason: answer.finalization_reason,
      elapsedMs: Date.now() - started,
    };
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
  }
  assert.ok(
    report.task,
    'Run once with --run-task before capturing a completed workflow',
  );
  await page.goto(route, { waitUntil: 'networkidle' });
  assert.equal(
    await page.getByText('⚠️ 模型服务认证失败', { exact: false }).count(),
    0,
  );
  await capture('workbench-dark');
  await page.evaluate(() => localStorage.setItem('miniclaw-theme', 'light'));
  await page.reload({ waitUntil: 'networkidle' });
  await capture('workbench-light');
  await page.evaluate(() => localStorage.setItem('miniclaw-theme', 'dark'));
  await page.goto(origin + '/settings?tab=preferences', {
    waitUntil: 'networkidle',
  });
  await capture('preferences');
  await page.goto(route, { waitUntil: 'networkidle' });
  await page.setViewportSize({ width: 390, height: 1000 });
  await capture('mobile');
  await fs.writeFile(
    path.join(root, 'data/readme-showcase-final-snapshot.txt'),
    await page.locator('body').ariaSnapshot(),
  );
  const publicContext = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  });
  const login = await publicContext.newPage();
  login.on('pageerror', (error) => report.errors.push(error.message));
  await login.goto(origin + '/login', { waitUntil: 'networkidle' });
  await login.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((img) => img.decode().catch(() => {})),
    );
  });
  await login.screenshot({ path: path.join(folder, 'login.png') });
  report.screenshots.push({
    name: 'login.png',
    route: '/login',
    viewport: login.viewportSize(),
  });
  assert.deepEqual(report.errors, []);
  console.log(
    JSON.stringify({
      completed: true,
      screenshots: report.screenshots.map((item) => item.name),
      pageErrors: report.errors.length,
      task: report.task.finalizationReason,
    }),
  );
} finally {
  await fs.writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
  await browser.close();
}
