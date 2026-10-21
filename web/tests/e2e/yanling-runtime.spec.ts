import { expect, test } from '@playwright/test';
import { testOrigin } from './test-origin';
const composer = '/tests/e2e/composer-acceptance-harness.html';

test('已保存草稿改写后发送成功，不再恢复旧缓存', async ({ page }) => {
  await page.goto(composer + '?saved=1');
  const input = page.getByRole('textbox', { name: '消息草稿' });
  await expect(input).toHaveValue('缓存中的旧草稿');
  await input.fill('改写后实际发送的内容');
  await page.getByRole('button', { name: '发送消息' }).click();
  await page.getByRole('button', { name: '完成回调', exact: true }).click();
  await expect(input).toHaveValue('');
  await page.getByRole('button', { name: '会话 B', exact: true }).click();
  await page.getByRole('button', { name: '会话 A', exact: true }).click();
  await expect(input).toHaveValue('');
});

test('A 的延迟成功不清空 B 的草稿及保存计时器', async ({ page }) => {
  await page.goto(composer);
  const input = page.getByRole('textbox', { name: '消息草稿' });
  await input.fill('A 已提交内容');
  await page.getByRole('button', { name: '发送消息' }).click();
  await page.getByRole('button', { name: '会话 B', exact: true }).click();
  await input.fill('B 尚未发送的新草稿');
  await page.getByRole('button', { name: '完成回调', exact: true }).click();
  await expect(input).toHaveValue('B 尚未发送的新草稿');
  await page.getByRole('button', { name: '会话 A', exact: true }).click();
  await expect(input).toHaveValue('');
  await page.getByRole('button', { name: '会话 B', exact: true }).click();
  await expect(input).toHaveValue('B 尚未发送的新草稿');
  await expect(page.getByLabel('回调次数')).toHaveText('1');
});

test('同会话发送完成只清理已发送版本，保留后续文字与图片', async ({ page }) => {
  await page.goto(composer);
  const input = page.getByRole('textbox', { name: '消息草稿' });
  await input.fill('先发出的文本');
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lWQAAAAASUVORK5CYII=',
    'base64',
  );
  await page.locator('input[type=file][accept="image/*"]').setInputFiles({
    name: 'sent-image.png',
    mimeType: 'image/png',
    buffer: png,
  });
  await expect(page.locator('img[alt="sent-image.png"]')).toBeVisible();
  await page.getByRole('button', { name: '发送消息' }).click();
  await input.fill('等待期间编辑的新草稿');
  await page.locator('input[type=file][accept="image/*"]').setInputFiles({
    name: 'new-draft.png',
    mimeType: 'image/png',
    buffer: png,
  });
  await expect(page.locator('img[alt="new-draft.png"]')).toBeVisible();
  await page.getByRole('button', { name: '完成回调', exact: true }).click();
  await expect(input).toHaveValue('等待期间编辑的新草稿');
  await expect(page.locator('img[alt="new-draft.png"]')).toBeVisible();
  await expect(page.locator('img[alt="sent-image.png"]')).toBeHidden();
});

test('A 发出后离开又返回继续编辑，旧成功不能清理新版本', async ({ page }) => {
  await page.goto(composer);
  const input = page.getByRole('textbox', { name: '消息草稿' });
  await input.fill('A 已发送版本');
  await page.getByRole('button', { name: '发送消息' }).click();
  await page.getByRole('button', { name: '会话 B', exact: true }).click();
  await input.fill('B 保留');
  await page.getByRole('button', { name: '会话 A', exact: true }).click();
  await input.fill('A 返回后继续编辑');
  await page.getByRole('button', { name: '完成回调', exact: true }).click();
  await expect(input).toHaveValue('A 返回后继续编辑');
  await page.getByRole('button', { name: '会话 B', exact: true }).click();
  await page.getByRole('button', { name: '会话 A', exact: true }).click();
  await expect(input).toHaveValue('A 返回后继续编辑');
});

test('A 延迟失败不把失败提示或旧内容写进 B', async ({ page }) => {
  await page.goto(composer);
  const input = page.getByRole('textbox', { name: '消息草稿' });
  await input.fill('A 需要重试的内容');
  await page.getByRole('button', { name: '发送消息' }).click();
  await page.getByRole('button', { name: '会话 B', exact: true }).click();
  await input.fill('B 独立草稿');
  await page.getByRole('button', { name: '失败回调', exact: true }).click();
  await expect(page.getByRole('button', { name: '发送消息' })).toBeEnabled();
  await expect(input).toHaveValue('B 独立草稿');
  expect(await page.getByText('发送失败，输入已保留，请重试').count()).toBe(0);
  await page.getByRole('button', { name: '会话 A', exact: true }).click();
  await expect(input).toHaveValue('A 需要重试的内容');
});

for (const width of [1440, 390])
  test(`完整工作台 ${width}px 在存储拒绝时仍可输入、切换密度和关闭横幅`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.routeWebSocket('**/ws', () => {});
    await page.addInitScript(() => {
      for (const method of ['getItem', 'setItem', 'removeItem'])
        Object.defineProperty(Storage.prototype, method, {
          configurable: true,
          value: () => {
            throw new DOMException('Denied', 'SecurityError');
          },
        });
    });
    await page.route(`${testOrigin}/api/**`, (route) => {
      if (route.request().method() !== 'GET')
        return route.fulfill({ status: 405, body: 'Read-only test' });
      const pathname = new URL(route.request().url()).pathname;
      const group = {
        name: '隔离工作台',
        folder: 'main',
        added_at: '2026-10-20T00:00:00Z',
        kind: 'web',
        is_home: true,
        is_my_home: true,
        can_modify: true,
        execution_mode: 'host',
        agent_profile_name: '示例智能体',
      };
      return route.fulfill({
        json:
          pathname === '/api/auth/me'
            ? {
                user: {
                  id: 'denied-storage',
                  username: 'fixture',
                  display_name: 'Fixture',
                  role: 'admin',
                  status: 'active',
                  permissions: [],
                  must_change_password: false,
                },
                setupStatus: { needsSetup: false },
                appearance: {
                  appName: 'NibelClaw',
                  aiName: 'Fixture',
                  aiAvatarMode: 'brand',
                },
              }
            : pathname === '/api/groups'
              ? { groups: { 'web:main': group }, admin_host_only_mode: true }
              : pathname === '/api/config/user-im/status'
                ? { feishu: false, telegram: false }
                : {
                    initialized: true,
                    enabled: false,
                    groups: {},
                    messages: [],
                    hasMore: false,
                    agents: [],
                    sessions: [],
                    profiles: [],
                    providers: [],
                    accounts: [],
                    workspaces: [],
                    tasks: [],
                    followUps: [],
                  },
      });
    });
    await page.goto('/chat/main');
    const input = page.getByRole('textbox', { name: '消息草稿' });
    await expect(input).toBeVisible();
    await input.fill('存储不可用仍可编辑');
    await expect(page.getByText('这部分内容暂时无法显示')).toBeHidden();
    await page.getByRole('button', { name: '展开上下文面板' }).click();
    const density = page.getByRole('button', { name: /显示密度/ });
    await density.click();
    await expect(density).toContainText('紧凑');
    await page.keyboard.press('Escape');
    await expect(input).toHaveValue('存储不可用仍可编辑');
    await page.getByRole('button', { name: '关闭', exact: true }).click();
    await expect(page.getByText(/未配置消息渠道/)).toBeHidden();
  });
