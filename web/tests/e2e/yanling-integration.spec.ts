import { testOrigin } from './test-origin';
import { expect, test, type Page } from '@playwright/test';

async function publicAuth(page: Page) {
  await page.route(`${testOrigin}/api/**`, (route) =>
    route.fulfill({
      json: new URL(route.request().url()).pathname.endsWith('/register/status')
        ? { allowRegistration: true, requireInviteCode: true }
        : { initialized: true },
    }),
  );
}

test('场景图片被阻断时仍能填写和提交真实表单', async ({ page }) => {
  await publicAuth(page);
  await page.route('**/assets/yanling/**', (route) => route.abort());
  let writes = 0;
  await page.route(`${testOrigin}/api/auth/login`, (route) => {
    writes++;
    return route.fulfill({
      status: 400,
      json: { error: '隔离验证：保留表单错误' },
    });
  });
  await page.goto('/login');
  await page.getByLabel('用户名', { exact: true }).fill('archive_test');
  await page.getByLabel('密码', { exact: true }).fill('invalid-password');
  await page.getByRole('button', { name: '登录', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('隔离验证：保留表单错误');
  expect(writes).toBe(1);
});

test('PWA 品牌资源更新，安装身份保持，退休缓存清理不影响其他数据', async ({
  page,
}) => {
  await publicAuth(page);
  await page.goto('/login');
  await page.evaluate(async () => {
    localStorage.setItem('miniclaw-theme', 'light');
    localStorage.setItem('miniclaw-font-style', 'anthropic');
    await (
      await caches.open('api-groups-cache')
    ).put('/cache-fixture', new Response('old'));
    await (
      await caches.open('unrelated-product-cache')
    ).put('/cache-fixture', new Response('keep'));
  });
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => caches.keys()))
    .toEqual(['unrelated-product-cache']);
  expect(
    await page.evaluate(() => localStorage.getItem('miniclaw-theme')),
  ).toBe('light');
  await expect(page.locator('html')).toHaveClass(/font-anthropic/);
  const manifest = await (
    await page.request.get('/manifest.webmanifest')
  ).json();
  expect(manifest).toMatchObject({
    name: 'NibelClaw',
    short_name: 'NibelClaw',
    id: './',
    scope: './',
    start_url: './chat',
  });
  for (const icon of manifest.icons) {
    expect(icon.src).toContain('?v=yanling-20261020');
    const response = await page.request.get('/' + icon.src);
    expect(response.ok()).toBe(true);
  }
  expect(
    await page.evaluate(() =>
      navigator.serviceWorker.getRegistrations().then((rows) => rows.length),
    ),
  ).toBe(0);
});

test('重载不会改变用户的明暗与动效选择', async ({ page }) => {
  await publicAuth(page);
  await page.addInitScript(() => {
    localStorage.setItem('miniclaw-theme', 'dark');
    localStorage.setItem('yanling-motion', 'off');
  });
  await page.goto('/login');
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  const running = await page
    .locator('.auth-rain')
    .evaluate((node) => getComputedStyle(node).animationDuration);
  expect(running).toBe('0s');
});

for (const width of [1440, 1280, 1024, 768, 390, 320]) {
  test(`${width}px 输入、缩短视口模拟键盘后仍保留草稿`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 });
    await page.goto('/tests/e2e/yanling-workbench-harness.html');
    const input = page.getByPlaceholder('输入消息...');
    await input.fill('不发送的键盘验收草稿');
    await input.focus();
    await page.setViewportSize({ width, height: 420 });
    await expect(
      page.getByRole('button', { name: '发送消息' }),
    ).toBeInViewport();
    await expect(input).toHaveValue('不发送的键盘验收草稿');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
    await page.setViewportSize({ width, height: 768 });
    await expect(input).toHaveValue('不发送的键盘验收草稿');
  });
}
