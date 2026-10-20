import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

export async function verifyStates({
  browser,
  capture,
  runtime,
  state,
  report,
}) {
  const backend = 'http://127.0.0.1:3107';
  const admin = await browser.newContext({ storageState: state });
  async function request(context, method, url, data, expected = 200) {
    const response = await context.request[method](
      backend + url,
      data ? { data } : {},
    );
    report.checks.push({
      method,
      path: url,
      status: response.status(),
      expected,
    });
    assert.equal(response.status(), expected, `${method} ${url}`);
    return response;
  }
  const identity = await (await request(admin, 'get', '/api/auth/me')).json();
  assert.equal(identity.user.username, 'phase0_admin');
  assert.equal(identity.setupStatus.claudeConfigured, false);
  const fixture =
    (pathname, body, status = 200) =>
    async (page) => {
      await page.route(`http://127.0.0.1:5173${pathname}`, (route) => {
        assert.equal(
          route.request().method(),
          'GET',
          'State fixtures may only intercept GET',
        );
        return route.fulfill({ status, json: body });
      });
    };
  try {
    if (!process.argv.includes('--operations')) {
      await capture('fixture-registration-closed', '/register', {
        anonymous: true,
        fixture: fixture('/api/auth/register/status', {
          allowRegistration: false,
          requireInviteCode: true,
        }),
      });
      await capture('fixture-initialization', '/setup', {
        anonymous: true,
        fixture: fixture('/api/auth/status', { initialized: false }),
      });
      await capture('login-error', '/login', {
        anonymous: true,
        action: async (page) => {
          await page.locator('#login-username').fill('invalid_archive_user');
          await page
            .locator('#login-password')
            .fill(randomBytes(18).toString('hex'));
          await page.getByRole('button', { name: '登录', exact: true }).click();
          await page.getByRole('alert').waitFor();
        },
      });
      // Change only the disposable runtime's skip flag, then always restore it.
      await request(admin, 'put', '/api/config/system', {
        providerSetupSkipped: false,
      });
      try {
        await capture('providers-missing-model', '/chat');
      } finally {
        await request(admin, 'put', '/api/config/system', {
          providerSetupSkipped: true,
        });
      }
      await capture('task-create-manual', '/tasks', {
        action: async (page) => {
          await page
            .getByRole('button', { name: '创建任务', exact: true })
            .first()
            .click();
          await page
            .getByRole('button', { name: '手动配置', exact: true })
            .click();
        },
      });
      await capture('agents-create', '/agent-profiles', {
        action: async (page) => {
          await page.getByRole('button', { name: '新建', exact: true }).click();
        },
      });
      await capture('agents-blank-draft', '/agent-profiles', {
        action: async (page) => {
          await page.getByRole('button', { name: '新建', exact: true }).click();
          await page
            .getByRole('button', { name: '空白创建', exact: true })
            .click();
        },
      });
      await capture('skills-install', '/capabilities/skills', {
        action: async (page) => {
          await page
            .getByRole('button', { name: '安装技能', exact: true })
            .click();
          await page.getByRole('dialog').waitFor();
        },
      });
      await capture('mcp-configure', '/capabilities/mcp', {
        action: async (page) => {
          await page.getByRole('button', { name: '添加', exact: true }).click();
          await page.getByRole('dialog').waitFor();
        },
      });
      await capture('fixture-usage-error', '/usage', {
        fixture: fixture(
          '/api/usage/stats?*',
          { error: '隔离状态：统计服务暂时不可用' },
          503,
        ),
      });
      for (const [name, tab] of [
        ['invites', '邀请码'],
        ['audit', '审计日志'],
      ]) {
        await capture(`users-${name}`, '/users', {
          action: async (page) => {
            await page.getByRole('tab', { name: tab }).click();
            await page.waitForLoadState('networkidle');
          },
        });
      }
      for (const [name, label] of [
        ['dashboard', '仪表盘'],
        ['plans', '套餐管理'],
        ['users', '用户账务'],
        ['redeem', '兑换码'],
        ['audit', '计费审计'],
      ]) {
        await capture(`billing-${name}`, '/settings?tab=billing', {
          action: async (page) => {
            await page
              .getByRole('button', { name: label, exact: true })
              .click();
            await page.waitForLoadState('networkidle');
          },
        });
      }

      // Actual accounts and actual form login. Private sessions remain ignored.
      for (const [kind, mustChange] of [
        ['member', false],
        ['password', true],
      ]) {
        const context = await browser.newContext();
        const username = `archive_${kind}_${Date.now().toString(36)}`;
        const password = `Aa1!${randomBytes(18).toString('base64url')}`;
        await request(
          admin,
          'post',
          '/api/admin/users',
          {
            username,
            password,
            display_name: mustChange ? '隔离改密测试' : '隔离普通成员',
            role: 'member',
            permissions: [],
            must_change_password: mustChange,
          },
          201,
        );
        const page = await context.newPage();
        await page.goto('http://127.0.0.1:5173/login');
        await page.locator('#login-username').fill(username);
        await page.locator('#login-password').fill(password);
        const loginResponse = page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === '/api/auth/login' &&
            response.request().method() === 'POST',
        );
        await page.getByRole('button', { name: '登录', exact: true }).click();
        assert.equal((await loginResponse).status(), 200);
        await page.waitForURL(mustChange ? '**/settings' : '**/chat');
        const memberState = await context.storageState({
          path: path.join(runtime, `pages-${kind}-state.json`),
        });
        await capture(
          mustChange ? 'password-required' : 'member-settings',
          '/settings?tab=system',
          { storage: memberState },
        );
        await capture(`${kind}-restricted-users`, '/users', {
          storage: memberState,
        });
        await request(context, 'get', '/api/admin/users', undefined, 403);
        await request(context, 'get', '/api/config/system', undefined, 403);
        report.checks.push({
          branch: kind,
          actualFormLogin: 200,
          mustChange,
          permissions: [],
        });
        await context.close();
      }
    }
    // Future-dated, immediately paused definition. It never executes a model.
    const created = await (
      await request(admin, 'post', '/api/tasks', {
        prompt: '隔离验收：整理项目档案（不执行）',
        schedule_type: 'once',
        schedule_value: new Date(Date.now() + 7 * 86400000).toISOString(),
        chat_jid: 'web:main',
        context_mode: 'isolated',
        execution_type: 'agent',
      })
    ).json();
    let tasks = await (
      await request(admin, 'get', '/api/tasks?include_deleted=1')
    ).json();
    let task = tasks.tasks.find((item) => item.id === created.taskId);
    assert.ok(task);
    await request(admin, 'patch', `/api/tasks/${task.id}`, {
      status: 'paused',
      expected_revision: task.revision,
    });
    await capture('task-paused-detail', '/tasks', {
      action: async (page) => {
        await page
          .getByRole('button', { name: /展开.*任务详情/ })
          .first()
          .click();
      },
    });
    tasks = await (
      await request(admin, 'get', '/api/tasks?include_deleted=1')
    ).json();
    task = tasks.tasks.find((item) => item.id === task.id);
    await request(
      admin,
      'delete',
      `/api/tasks/${task.id}?expected_revision=${task.revision}`,
    );
    await capture('task-trash', '/tasks', {
      action: async (page) => {
        await page.getByRole('tab', { name: /回收站/ }).click();
      },
    });

    // Real memory create/edit, concurrent revision conflict, history and forget.
    const memoryPath = '/api/memory/workspaces/web%3Amain/items';
    const memoryTitle = `隔离验收：界面设计约定 ${Date.now().toString(36)}`;
    const memory = await (
      await request(
        admin,
        'post',
        memoryPath,
        {
          kind: 'decision',
          title: memoryTitle,
          content: '保持真实业务流程，使用独立场景与稳定阅读面。',
          idempotencyKey: randomBytes(18).toString('hex'),
        },
        201,
      )
    ).json();
    await capture('memory-edit-history', '/memory', {
      action: async (page) => {
        await page
          .getByRole('button', { name: new RegExp(memoryTitle) })
          .click();
      },
    });
    await capture('memory-conflict', '/memory', {
      action: async (page) => {
        await page
          .getByRole('button', { name: new RegExp(memoryTitle) })
          .click();
        await page.locator('#memory-content').fill('本页未保存的本地草稿。');
        await request(admin, 'patch', `${memoryPath}/${memory.item.id}`, {
          expectedRevision: memory.item.revision,
          content: '另一个会话已更新该约定，旧修订不得覆盖。',
        });
        await page.getByRole('button', { name: /保存 revision/ }).click();
        await page.getByText('保存冲突：这条记忆已被其他会话更新').waitFor();
      },
    });
    await capture('memory-forget-confirm', '/memory', {
      action: async (page) => {
        await page
          .getByRole('button', { name: new RegExp(memoryTitle) })
          .click();
        await page.getByRole('button', { name: '忘记', exact: true }).click();
        await page.getByRole('alertdialog').waitFor();
      },
    });
  } finally {
    await admin.close();
  }
}
