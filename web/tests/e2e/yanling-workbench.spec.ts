import { testOrigin } from './test-origin';
import { expect, test } from '@playwright/test';
const fixture = '/tests/e2e/yanling-workbench-harness.html';

test('快捷起点只填草稿且聚焦，不触发发送', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') writes.push(request.url());
  });
  await page.goto(fixture);
  await page.getByRole('button', { name: /分析代码/ }).click();
  await expect(page.getByPlaceholder('输入消息...')).toHaveValue(
    '帮我阅读和分析一段代码的逻辑',
  );
  await expect(page.getByPlaceholder('输入消息...')).toBeFocused();
  expect(writes).toEqual([]);
});

test('断线和未终态保留真实文字，绝不演出成功', async ({ page }) => {
  await page.routeWebSocket('**/ws', () => {});
  await page.goto(fixture);
  await page.evaluate(() => (window as any).__yanlingFixture.connect());
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'ready',
  );
  await page.evaluate(() => (window as any).__yanlingFixture.start());
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'waiting',
  );
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'offline',
  );
  await expect(
    page.getByRole('button', { name: '停止当前运行' }),
  ).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'waiting',
  );
  await page.evaluate(() => (window as any).__yanlingFixture.finish());
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'ready',
  );
});

test('桌面对话列表与窄阅读区文件面板使用抽屉并恢复焦点', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto(fixture);
  const sessions = page.getByRole('button', { name: '对话列表', exact: true });
  await sessions.click();
  await expect(page.getByRole('dialog', { name: '对话列表' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sessions).toBeFocused();
  await page.getByRole('button', { name: '展开上下文面板' }).click();
  await expect(page.getByTestId('mobile-context-sheet')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('button', { name: '展开上下文面板' }),
  ).toBeFocused();
});

test('有内容后场景退场，关闭动效保持静态完整', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('yanling-motion', 'off'));
  await page.goto(fixture);
  await expect(page.getByTestId('scene-layer')).toHaveAttribute(
    'data-mode',
    'welcome',
  );
  await page.evaluate(() => (window as any).__yanlingFixture.populate());
  await expect(page.getByTestId('scene-layer')).toHaveAttribute(
    'data-mode',
    'conversation',
  );
  await expect(page.getByTestId('workspace-transition')).toHaveCSS(
    'animation-duration',
    '0s',
  );
  await expect(page.getByPlaceholder('输入消息...')).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
});

test('切换工作区保留草稿且不会重复发送', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') writes.push(request.url());
  });
  await page.goto(fixture);
  const input = page.getByPlaceholder('输入消息...');
  await input.fill('第一份草稿');
  await page.evaluate(() => (window as any).__yanlingFixture.switchWorkspace());
  await expect(input).toHaveValue('');
  await input.fill('第二份草稿');
  await page.evaluate(() => (window as any).__yanlingFixture.returnWorkspace());
  await expect(input).toHaveValue('第一份草稿');
  expect(writes).toEqual([]);
});

test('阅读历史时流式事件不抢滚动，场景不随 token 更新', async ({ page }) => {
  await page.routeWebSocket('**/ws', () => {});
  await page.goto(`${fixture}?conversation=1`);
  await page.evaluate(() => {
    (window as any).__yanlingFixture.connect();
    (window as any).__yanlingFixture.start();
  });
  const scroller = page.locator('[data-message-scroll-root]');
  await scroller.hover();
  await page.mouse.wheel(0, -6000);
  await expect.poll(() => scroller.evaluate((el) => el.scrollTop)).toBe(0);
  await page.evaluate(() => {
    (window as any).__sceneMutations = 0;
    new MutationObserver((records) => {
      (window as any).__sceneMutations += records.length;
    }).observe(document.querySelector('[data-testid=scene-layer]')!, {
      subtree: true,
      attributes: true,
      childList: true,
    });
    (window as any).__yanlingFixture.delta();
    (window as any).__yanlingFixture.tool();
  });
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'tools',
  );
  await expect(scroller).toBeVisible();
  expect(await scroller.evaluate((el) => el.scrollTop)).toBe(0);
  expect(await page.evaluate(() => (window as any).__sceneMutations)).toBe(0);
});

test('后台暂停场景，返回前台后遵从动态档位', async ({ page }) => {
  await page.goto(fixture);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByTestId('scene-layer')).toHaveAttribute(
    'data-paused',
    'true',
  );
  await expect(page.locator('.scene-rain')).toHaveCSS(
    'animation-play-state',
    'paused',
  );
});

test('停止请求失败时保留运行和草稿，不伪造终态', async ({ page }) => {
  let stopRequests = 0;
  await page.routeWebSocket('**/ws', () => {});
  await page.route('**/api/groups/**/interrupt', (route) => {
    stopRequests++;
    return route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: '隔离服务暂不可用' }),
    });
  });
  await page.goto(fixture);
  await page.evaluate(() => {
    (window as any).__yanlingFixture.connect();
    (window as any).__yanlingFixture.start();
  });
  await page.getByRole('button', { name: '停止当前运行' }).click();
  await expect(
    page.getByRole('button', { name: '停止当前运行' }),
  ).toBeEnabled();
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'waiting',
  );
  expect(stopRequests).toBe(1);
});

test('小屏长内容与两倍文字可滚动且主要操作仍可达', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto(`${fixture}?conversation=1`);
  await expect(page.getByPlaceholder('输入消息...')).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.evaluate(() => (document.documentElement.style.fontSize = '32px'));
  await page.getByPlaceholder('输入消息...').fill('放大文字检查');
  await expect(page.getByRole('button', { name: '发送消息' })).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
});

test('真实消息方向下显示完成和失败终态', async ({ page }) => {
  await page.routeWebSocket('**/ws', () => {});
  await page.goto(`${fixture}?conversation=1`);
  await page.evaluate(() => (window as any).__yanlingFixture.connect());
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'completed',
  );
  await page.evaluate(() => (window as any).__yanlingFixture.populate('error'));
  await expect(page.getByTestId('run-status')).toHaveAttribute(
    'data-phase',
    'error',
  );
});

test('主会话与两个子会话的建议和草稿相互隔离', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(fixture);
  await page.evaluate(() =>
    (window as any).__yanlingFixture.addConversations(),
  );
  const input = page.getByPlaceholder('输入消息...');
  await page.getByRole('button', { name: /分析代码/ }).click();
  const choose = async (name: RegExp) => {
    await page.getByRole('button', { name: '对话列表', exact: true }).click();
    await page
      .getByRole('dialog', { name: '对话列表' })
      .getByRole('button', { name })
      .first()
      .click();
  };
  await choose(/隔离子会话 A/);
  await expect(input).toHaveValue('');
  await input.fill('A 的草稿');
  await choose(/隔离子会话 B/);
  await expect(input).toHaveValue('');
  await input.fill('B 的草稿');
  await choose(/隔离子会话 A/);
  await expect(input).toHaveValue('A 的草稿');
  await choose(/移动端测试工作区 对话/);
  await expect(input).toHaveValue('帮我阅读和分析一段代码的逻辑');
});

test('打开预览时缩窄窗口保留最前层焦点，关闭后再迁移面板', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.route('**/test-image.svg', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" />',
    }),
  );
  await page.goto(fixture);
  await page.getByRole('button', { name: '展开上下文面板' }).click();
  await page.getByText('notes.md', { exact: true }).click();
  const preview = page.getByRole('dialog', { name: '预览 notes.md' });
  await expect(preview).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(preview).toBeVisible();
  await expect
    .poll(() => preview.evaluate((el) => el.contains(document.activeElement)))
    .toBe(true);
  await expect(page.getByTestId('mobile-context-sheet')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(preview).toBeHidden();
  await expect(page.getByTestId('mobile-context-sheet')).toBeVisible();
});

for (const width of [1440, 390]) {
  test(`无工作区时 ${width}px 具有可操作的新建入口`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.routeWebSocket('**/ws', () => {});
    await page.route(`${testOrigin}/api/**`, (route) => {
      if (route.request().method() !== 'GET')
        return route.fulfill({ status: 405, body: 'Read-only fixture' });
      const pathname = new URL(route.request().url()).pathname;
      const body =
        pathname === '/api/auth/me'
          ? {
              user: {
                id: 'empty-fixture',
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
          : {
              groups: {},
              profiles: [],
              providers: [],
              skills: [],
              servers: [],
            };
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    });
    await page.goto('/chat');
    await expect(
      page
        .getByRole('main')
        .getByRole('button', { name: '新建工作区', exact: true })
        .last(),
    ).toBeVisible();
    await page
      .getByRole('main')
      .getByRole('button', { name: '新建工作区', exact: true })
      .last()
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByPlaceholder('输入消息...')).toBeHidden();
    if (width === 1440) {
      await page.keyboard.press('Escape');
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.evaluate(
        () => (document.documentElement.style.fontSize = '32px'),
      );
      await expect(page.locator('html')).toHaveCSS('font-size', '32px');
      await expect
        .poll(() =>
          page
            .getByRole('navigation', { name: '主导航' })
            .evaluate((el) => Math.round(el.getBoundingClientRect().width)),
        )
        .toBe(72);
      await expect
        .poll(() =>
          page
            .getByRole('main')
            .evaluate((el) => Math.round(el.getBoundingClientRect().width)),
        )
        .toBeGreaterThanOrEqual(700);
    }
  });
}

test('长链接、长文件名和消息菜单保留布局与操作', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(`${fixture}?conversation=1`);
  const longName = await page.evaluate(() =>
    (window as any).__yanlingFixture.longContent(),
  );
  const scroller = page.locator('[data-message-scroll-root]');
  await scroller.hover();
  await page.mouse.wheel(0, -8000);
  await page
    .getByRole('button', { name: '消息菜单', exact: true })
    .first()
    .click();
  await expect(
    page.getByRole('button', { name: '复制 Markdown', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: '复制 Markdown', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: '复制 Markdown', exact: true }),
  ).toBeHidden();
  await page.getByRole('button', { name: '展开上下文面板' }).click();
  await expect(page.getByText(longName, { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '发送消息' })).toBeInViewport();
  const panel = page.locator('.workbench-panel');
  await expect
    .poll(() =>
      panel.evaluate((el) => Math.round(el.getBoundingClientRect().width)),
    )
    .toBe(320);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
});
