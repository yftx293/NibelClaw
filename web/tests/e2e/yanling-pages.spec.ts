import { expect, test } from '@playwright/test';

async function mockWorkstation(page: import('@playwright/test').Page) {
  await page.routeWebSocket('**/ws', () => {});
  await page.route('http://127.0.0.1:5173/api/**', (route) => {
    const pathname = new URL(route.request().url()).pathname;
    return route.fulfill({
      json:
        pathname === '/api/auth/me'
          ? {
              user: {
                id: 'archive-admin',
                username: 'preview',
                display_name: 'Preview',
                role: 'admin',
                status: 'active',
                permissions: [],
                must_change_password: false,
              },
              setupStatus: { needsSetup: false },
            }
          : pathname === '/api/billing/status'
            ? { enabled: false }
            : {
                groups: {},
                tasks: [],
                groupNames: {},
                runningTaskIds: [],
                profiles: [],
                providers: [],
                accounts: [],
                workspaces: [],
              },
    });
  });
}

for (const route of ['/login', '/register', '/setup/channels']) {
  test(`短视口 ${route} 能滚动到页面底部`, async ({ page }) => {
    if (route.startsWith('/setup')) {
      await mockWorkstation(page);
    } else {
      await page.route('http://127.0.0.1:5173/api/**', (request) =>
        request.fulfill({
          json: request.request().url().includes('/register/status')
            ? { allowRegistration: true, requireInviteCode: true }
            : { initialized: true },
        }),
      );
    }
    await page.setViewportSize({ width: 390, height: 640 });
    await page.goto(route);
    const shell = page.locator('.auth-shell');
    await expect(shell).toBeVisible();
    await page.mouse.move(300, 500);
    await page.mouse.wheel(0, 2500);
    await expect
      .poll(() => shell.evaluate((node) => node.scrollTop))
      .toBeGreaterThan(0);
    await page.locator('.auth-footnote').scrollIntoViewIfNeeded();
    const footer = await page.locator('.auth-footnote').boundingBox();
    expect(footer!.y + footer!.height).toBeLessThanOrEqual(641);
    const action = page.getByRole('button', {
      name:
        route === '/login'
          ? '登录'
          : route === '/register'
            ? '注册'
            : '完成并进入工作台',
      exact: true,
    });
    await action.scrollIntoViewIfNeeded();
    await expect(action).toBeInViewport();
    await expect(action).toBeEnabled();
  });
}

test('任务表单限制键盘焦点，Escape 关闭并返回创建入口', async ({ page }) => {
  await mockWorkstation(page);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/tasks');
  const trigger = page
    .getByRole('button', { name: '创建任务', exact: true })
    .first();
  await trigger.click();
  const dialog = page.getByRole('dialog', {
    name: '创建定时任务',
    exact: true,
  });
  await expect(dialog).toBeVisible();
  for (let index = 0; index < 12; index++) {
    await page.keyboard.press('Tab');
    expect(
      await dialog.evaluate((node) => node.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('旧能力与设置入口继续跳转到原有业务路由', async ({ page }) => {
  await mockWorkstation(page);
  for (const [from, to] of [
    ['/skills', '/capabilities/skills'],
    ['/mcp-servers', '/capabilities/mcp'],
    ['/plugins', '/capabilities/plugins'],
    ['/settings?tab=memory', '/memory'],
    ['/settings?tab=usage', '/usage'],
    ['/groups', '/chat'],
  ]) {
    await page.goto(from);
    await expect.poll(() => new URL(page.url()).pathname).toBe(to);
  }
});

test('iOS 独立模式的 Hash 入口保留兼容跳转', async ({ page }) => {
  await mockWorkstation(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { value: true });
    Object.defineProperty(navigator, 'userAgent', { value: 'iPhone' });
  });
  await page.goto('/#/skills');
  await expect
    .poll(() => new URL(page.url()).hash)
    .toBe('#/capabilities/skills');
  await expect(
    page.getByRole('heading', { name: 'Skills', exact: true }),
  ).toBeVisible();
});

test('关闭注册时直接链接也不显示注册表单或提交请求', async ({ page }) => {
  let writes = 0;
  await page.route('http://127.0.0.1:5173/api/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (route.request().method() !== 'GET') writes++;
    return route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify(
        path.endsWith('/register/status')
          ? { allowRegistration: false, requireInviteCode: true }
          : { initialized: true },
      ),
    });
  });
  await page.goto('/register');
  await expect(page.getByText('当前暂未开放注册')).toBeVisible();
  await expect(page.locator('#reg-username')).toHaveCount(0);
  await page.getByRole('button', { name: '返回登录', exact: true }).click();
  await expect(page.locator('#login-username')).toBeVisible();
  expect(writes).toBe(0);
});

test('认证错误可读，提交期间阻止重复请求并保留输入', async ({ page }) => {
  await page.route('http://127.0.0.1:5173/api/auth/status', (route) =>
    route.fulfill({ json: { initialized: true } }),
  );
  await page.route('http://127.0.0.1:5173/api/auth/register/status', (route) =>
    route.fulfill({
      json: { allowRegistration: true, requireInviteCode: true },
    }),
  );
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let writes = 0;
  await page.route('http://127.0.0.1:5173/api/auth/login', async (route) => {
    writes++;
    await gate;
    await route.fulfill({ status: 401, json: { error: '用户名或密码错误' } });
  });
  await page.goto('/login');
  await page.getByLabel('用户名', { exact: true }).fill('archive_test');
  await page.getByLabel('密码', { exact: true }).fill('incorrect-password');
  await page.getByRole('button', { name: '登录', exact: true }).click();
  await expect(page.getByRole('button', { name: '登录中...' })).toBeDisabled();
  release();
  await expect(page.getByRole('alert')).toContainText('用户名或密码错误');
  await expect(page.locator('#login-username')).toHaveValue('archive_test');
  expect(writes).toBe(1);
});
