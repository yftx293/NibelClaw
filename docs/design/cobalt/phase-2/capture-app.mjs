// Screenshots use the real frontend with local, empty API fixtures.
// No backend, credentials, model requests, or user data are involved.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../../web/node_modules/playwright/index.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2] || 'after';
const browser = await chromium.launch({ channel: 'chromium', headless: true });
const user = {
  id: 'design-preview',
  username: 'yftx293',
  display_name: 'yftx293',
  role: 'admin',
  status: 'active',
  permissions: [],
  must_change_password: false,
  avatar_color: null,
  avatar_emoji: null,
  avatar_url: null,
};
const requests = new Set();
const errors = [];
const screenshots = [];
try {
  for (const [name, routePath, width, height, theme] of [
    ['preferences-light', '/settings?tab=preferences', 1440, 960, 'light'],
    ['preferences-dark', '/settings?tab=preferences', 1440, 960, 'dark'],
    ['settings-light', '/settings?tab=claude', 1440, 960, 'light'],
    ['agents-light', '/agent-profiles', 1440, 960, 'light'],
    ['chat-light', '/chat', 1440, 960, 'light'],
    ['preferences-mobile', '/settings?tab=preferences', 390, 844, 'light'],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: 'reduce',
    });
    await context.addInitScript((theme) => {
      localStorage.setItem('miniclaw-theme', theme);
    }, theme);
    await context.routeWebSocket('**/ws', () => {});
    await context.route('http://127.0.0.1:5173/api/**', async (route) => {
      const pathname = new URL(route.request().url()).pathname;
      requests.add(pathname);
      let body;
      if (pathname === '/api/auth/me')
        body = {
          user,
          setupStatus: { needsSetup: false },
          appearance: {
            appName: 'Miniclaw',
            aiName: 'Miniclaw',
            aiAvatarMode: 'brand',
          },
        };
      else if (pathname === '/api/auth/status') body = { initialized: true };
      else if (pathname === '/api/billing/status') body = { enabled: true };
      else if (pathname === '/api/groups')
        body = { groups: {}, admin_host_only_mode: false };
      else if (pathname === '/api/agent-profiles')
        body = {
          profiles: [],
          model_configs: [],
          default_model_config_id: null,
        };
      else if (pathname === '/api/config/claude/providers')
        body = { providers: [], defaultProviderId: null };
      else if (pathname.endsWith('/health')) body = { statuses: [] };
      else
        body = {
          groups: {},
          profiles: [],
          providers: [],
          skills: [],
          messages: [],
          agents: [],
          sessions: [],
          tasks: [],
          capabilities: [],
          statuses: [],
        };
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    });
    const page = await context.newPage();
    page.on('pageerror', (error) =>
      errors.push({ name, message: error.message }),
    );
    await page.goto(`http://127.0.0.1:5173${routePath}`, {
      waitUntil: 'networkidle',
    });
    if (name.startsWith('chat'))
      await page
        .getByText('暂无智能体工作区', { exact: true })
        .first()
        .waitFor();
    else
      await page
        .getByRole('heading', {
          name: name.startsWith('preferences')
            ? '常规'
            : name.startsWith('settings')
              ? '模型配置'
              : '自定义智能体',
          exact: true,
        })
        .first()
        .waitFor();
    await page.evaluate(() => document.fonts.ready);
    const file = `${mode}-${name}.png`;
    await page.screenshot({ path: path.join(directory, file) });
    const inspection = await page.evaluate(() => ({
      scheme: document.documentElement.className,
      primary: getComputedStyle(document.documentElement)
        .getPropertyValue('--primary')
        .trim(),
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
      themeColor: document
        .querySelector('meta[name="theme-color"]')
        ?.getAttribute('content'),
    }));
    screenshots.push({
      file,
      route: routePath,
      width,
      height,
      theme,
      ...inspection,
    });
    await context.close();
  }
  await fs.writeFile(
    path.join(directory, `${mode}-app.json`),
    JSON.stringify(
      {
        scope:
          'Real frontend, local empty API fixtures; not backend functional regression.',
        screenshots,
        requests: [...requests],
        errors,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(
    JSON.stringify(
      {
        mode,
        screenshots: screenshots.length,
        requests: [...requests],
        errors,
      },
      null,
      2,
    ),
  );
  if (errors.length) process.exitCode = 1;
} finally {
  await browser.close();
}
