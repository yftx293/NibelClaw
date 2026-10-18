import { expect, test, type Page } from '@playwright/test';

async function mockApp(page: Page) {
  await page.routeWebSocket('**/ws', () => {});
  await page.route('http://127.0.0.1:5173/api/**', route => {
    const pathname = new URL(route.request().url()).pathname;
    const body = pathname === '/api/auth/me'
      ? { user: { id: 'appearance-test', username: 'preview', display_name: 'Preview', role: 'admin', status: 'active', permissions: [], must_change_password: false }, setupStatus: { needsSetup: false }, appearance: { appName: 'Miniclaw', aiName: 'Miniclaw', aiAvatarMode: 'brand' } }
      : pathname === '/api/billing/status' ? { enabled: true }
      : { groups: {}, profiles: [], providers: [], skills: [], servers: [] };
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) });
  });
}

const preferences = '/settings?tab=preferences';
const schemes = [
  { value: 'cobalt', label: '钴蓝', light: '#f3f5f8', dark: '#151c27' },
  { value: 'default', label: '经典绿', light: '#ffffff', dark: '#0f172a' },
  { value: 'orange', label: '暖橙', light: '#faf9f5', dark: '#0a0a0a' },
  { value: 'neutral', label: '素白', light: '#ffffff', dark: '#09090b' },
] as const;

// Block React once to inspect initial HTML, then compare the mounted application.
// This catches first-paint drift as well as accidental migration of old choices.
for (const scheme of schemes) {
  for (const theme of ['light', 'dark'] as const) {
    test(`保存的 ${scheme.label}/${theme} 在首屏与刷新后保持一致`, async ({ page }) => {
      await mockApp(page);
      await page.addInitScript(({ value, theme }) => {
        localStorage.setItem('miniclaw-color-scheme', value);
        localStorage.setItem('miniclaw-theme', theme);
        localStorage.setItem('miniclaw-font-style', 'anthropic');
      }, { value: scheme.value, theme });
      await page.route('**/src/main.tsx', route => route.abort());
      await page.goto(preferences);
      const expectedClass = scheme.value === 'default' ? '' : `theme-${scheme.value}`;
      const initial = await page.locator('html').getAttribute('class');
      expect(initial).toContain(expectedClass);
      expect(initial).toContain('font-anthropic');
      expect(initial?.includes('dark')).toBe(theme === 'dark');
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', scheme[theme]);
      await page.unroute('**/src/main.tsx');
      await page.reload();
      await expect(page.getByRole('button', { name: scheme.label, exact: true })).toHaveAttribute('aria-pressed', 'true');
      expect(await page.locator('html').getAttribute('class')).toBe(initial);
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', scheme[theme]);
      expect(await page.evaluate(() => localStorage.getItem('miniclaw-color-scheme'))).toBe(scheme.value);
    });
  }
}

test('新设备默认钴蓝，显式暖橙和字体选择能跨刷新保存', async ({ page }) => {
  await mockApp(page);
  await page.goto(preferences);
  await expect(page.getByRole('button', { name: '钴蓝', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '暖橙', exact: true }).click();
  await page.getByRole('button', { name: 'Hello 你好 Anthropic' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: '暖橙', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveClass(/font-anthropic/);
  expect(await page.evaluate(() => localStorage.getItem('miniclaw-color-scheme'))).toBe('orange');
  for (const scheme of schemes) {
    await page.getByRole('button', { name: scheme.label, exact: true }).click();
    await expect(page.getByRole('button', { name: scheme.label, exact: true })).toHaveAttribute('aria-pressed', 'true');
    const classes = await page.locator('html').getAttribute('class');
    expect(classes?.match(/theme-(cobalt|orange|neutral)/g)?.length ?? 0).toBe(scheme.value === 'default' ? 0 : 1);
  }
});

test('跟随系统实时更新浅深模式和浏览器颜色', async ({ page }) => {
  await mockApp(page);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(preferences);
  await page.getByRole('button', { name: '跟随系统', exact: true }).click();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#151c27');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f3f5f8');
});

test('未知偏好安全回落，不覆盖旧存储', async ({ page }) => {
  await mockApp(page);
  await page.addInitScript(() => {
    localStorage.setItem('miniclaw-color-scheme', 'future-scheme');
    localStorage.setItem('miniclaw-theme', 'invalid');
  });
  await page.goto(preferences);
  await expect(page.getByRole('button', { name: '钴蓝', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  expect(await page.evaluate(() => localStorage.getItem('miniclaw-color-scheme'))).toBe('future-scheme');
});

test('手机设置导航和底部路由入口保持可操作', async ({ page }) => {
  await mockApp(page);
  await page.goto(preferences);
  await page.getByRole('button', { name: '打开导航' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: '模型配置', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('heading', { name: '模型配置', exact: true })).toBeVisible();
  for (const link of await page.locator('.floating-nav-item').all()) {
    const box = await link.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  await page.locator('.floating-nav-item[href="/agent-profiles"]').click();
  await expect(page).toHaveURL(/agent-profiles/);
});

test('桌面导航、个人菜单和工作台折叠保留行为', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await mockApp(page);
  await page.goto(preferences);
  await page.getByRole('button', { name: '个人菜单' }).click();
  await page.getByRole('button', { name: '个人设置', exact: true }).click();
  await expect(page).toHaveURL(/tab=profile/);
  await page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '工作台' }).click();
  const collapse = page.getByRole('button', { name: '收起智能体工作台', exact: true }).first();
  await expect(collapse).toBeVisible();
  await collapse.click();
  await expect(page.getByRole('button', { name: '展开智能体工作台', exact: true })).toBeVisible();
  await page.keyboard.press('Control+b');
  await expect(page.getByRole('button', { name: '收起智能体工作台', exact: true }).first()).toBeVisible();
});

test('公共组件保留键盘表单、菜单、弹窗焦点及通知行为', async ({ page }) => {
  await page.goto('/tests/e2e/appearance-harness.html');
  await page.getByLabel('输入内容', { exact: true }).fill('检查内容');
  await page.getByLabel('多行内容').fill('第一行\n第二行');
  await page.getByRole('checkbox').focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('checkbox')).toBeChecked();
  await page.getByRole('switch').focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('switch')).toBeChecked();
  await page.getByRole('combobox').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('combobox')).toHaveText('第二项');
  await page.getByRole('tab', { name: '第一页' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tabpanel')).toHaveText('第二面板');
  await page.getByRole('button', { name: '操作菜单' }).click();
  await page.getByRole('menuitem', { name: '选择操作', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('已选择');
  for (const [trigger, input] of [['打开对话框', '弹窗内容'], ['打开抽屉', '抽屉内容'], ['打开浮层', '浮层内容']]) {
    const button = page.getByRole('button', { name: trigger });
    await button.click();
    const field = page.getByLabel(input);
    await expect(field).toBeFocused();
    await field.fill('保留编辑');
    await page.keyboard.press('Escape');
    await expect(field).toBeHidden();
    await expect(button).toBeFocused();
  }
  await page.getByRole('button', { name: '提示入口' }).focus();
  await expect(page.getByRole('tooltip')).toHaveText('键盘也可查看提示');
  await page.getByRole('button', { name: '成功通知' }).click();
  await expect(page.locator('[data-sonner-toast][data-type="success"]')).toContainText('操作成功');
  await expect(page.getByRole('button', { name: '禁用操作' })).toBeDisabled();
  await expect(page.getByRole('button', { name: '加载中' })).toHaveAttribute('aria-busy', 'true');
});

for (const theme of ['light', 'dark']) {
  test(`钴蓝公共组件 ${theme} 状态具有可辨识边界和焦点`, async ({ page }) => {
    await page.addInitScript(theme => localStorage.setItem('miniclaw-theme', theme), theme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/tests/e2e/appearance-harness.html');
    const input = page.getByLabel('输入内容', { exact: true });
    await input.focus();
    const metrics = await input.evaluate(el => {
      const css = getComputedStyle(el);
      return { height: el.getBoundingClientRect().height, border: css.borderColor, ring: css.boxShadow, radius: css.borderRadius };
    });
    expect(metrics.height).toBeGreaterThanOrEqual(44);
    expect(metrics.radius).toBe('6px');
    expect(metrics.ring).not.toBe('none');
    await expect(page.getByRole('button', { name: '主要操作', exact: true })).toHaveCSS('background-color', theme === 'light' ? 'rgb(36, 84, 230)' : 'rgb(154, 175, 255)');
    const errorBorder = await page.getByLabel('错误状态').evaluate(el => getComputedStyle(el).borderColor);
    expect(errorBorder).not.toBe(metrics.border);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
}
