import assert from 'node:assert/strict';

export async function verifyMatrix({ capture, browser, state, report }) {
  const context = await browser.newContext({ storageState: state });
  const get = async (path) =>
    (await context.request.get('http://127.0.0.1:3107' + path)).json();
  const fixtures = (responses) => async (page) => {
    for (const [pattern, json] of Object.entries(responses)) {
      await page.route('http://127.0.0.1:5173' + pattern, (route) => {
        assert.equal(route.request().method(), 'GET');
        return route.fulfill({ json });
      });
    }
  };
  try {
    for (const [name, route] of [
      ['agents', '/agent-profiles'],
      ['memory', '/memory'],
      ['skills', '/capabilities/skills'],
      ['mcp', '/capabilities/mcp'],
      ['plugins', '/capabilities/plugins'],
      ['usage', '/usage'],
      ['users', '/users'],
      ['channels', '/setup/channels'],
      ['login', '/login'],
      ['register', '/register'],
    ]) {
      await capture(`${name}-320`, route, {
        width: 320,
        height: 740,
        anonymous: ['login', 'register'].includes(name),
      });
    }
    await capture('task-form-320', '/tasks', {
      width: 320,
      height: 740,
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
    const skill = {
      id: 'archive-review',
      name: '档案审阅（隔离示例）',
      description: '检视长内容、来源信息与禁用状态，不安装或执行。',
      source: 'user',
      sourceKey: 'user:archive-review',
      enabled: false,
      userInvocable: true,
      allowedTools: ['Read'],
      argumentHint: null,
      updatedAt: '2026-10-19T10:00:00Z',
      files: [{ name: 'SKILL.md', type: 'file', size: 320 }],
      content:
        '# 档案审阅\n\n这是只读 GET 状态示例，用于验证真实详情组件的长内容排版。\n\n```ts\nconst evidence = await readWorkspace();\n```\n\n' +
        '每一项结论都需要来源，所有执行权限继续由实际工作区决定。\n\n'.repeat(
          12,
        ),
    };
    await capture('fixture-skill-detail-disabled', '/capabilities/skills', {
      fixture: fixtures({
        '/api/skills': { skills: [skill] },
        '/api/skills/archive-review?*': { skill },
      }),
      action: async (page) => {
        await page
          .getByRole('button', { name: /查看 Skill/ })
          .first()
          .click();
      },
    });
    const server = {
      id: 'archive-vault',
      source: 'system',
      sourceKey: 'system:archive-vault',
      readonly: true,
      conflictSources: [],
      effective: false,
      type: 'http',
      url: 'https://example.invalid/mcp',
      headerKeys: ['Authorization'],
      hasHeaderSecrets: true,
      enabled: false,
      runtimeAvailable: false,
      unavailableReason: 'system_admin_only',
      memberAccess: 'admin_only',
      description: '隔离状态：管理员专用，当前不启用',
      addedAt: '2026-10-19T10:00:00Z',
    };
    await capture('fixture-mcp-authorization', '/capabilities/mcp', {
      fixture: fixtures({
        '/api/mcp-servers': { servers: [server] },
        '/api/mcp-servers/archive-vault?*': { server },
      }),
      action: async (page) => {
        await page
          .getByRole('button', { name: '查看 MCP archive-vault' })
          .click();
      },
    });
    await capture('fixture-plugin-warning', '/capabilities/plugins', {
      fixture: fixtures({
        '/api/plugins': {
          marketplaces: [
            {
              name: '隔离状态示例',
              syncedAt: '2026-10-19T10:00:00Z',
              plugins: [
                {
                  name: 'archive-index',
                  fullId: 'archive-index@example',
                  enabled: false,
                  version: '0.1.0',
                  description: '验证缺失文件提示；没有导入或启用。',
                  warnings: {
                    missing: ['commands/'],
                    note: '隔离示例：插件文件缺失',
                  },
                },
              ],
            },
          ],
        },
      }),
    });
    const workspaces = await get('/api/workspaces');
    await capture('fixture-memory-readonly', '/memory', {
      fixture: fixtures({
        '/api/workspaces': {
          ...workspaces,
          workspaces: workspaces.workspaces.map((workspace) => ({
            ...workspace,
            can_modify: false,
          })),
        },
      }),
    });
    const raw = await get('/api/usage/stats?days=7');
    const daily = Array.from({ length: 7 }, (_, i) => ({
      date: `2026-10-${13 + i}`,
      inputTokens: (i + 1) * 1200,
      outputTokens: (i + 1) * 400,
      cacheReadTokens: 0,
      cacheCreationTokens: 0,
      reasoningTokens: 0,
      totalTokens: (i + 1) * 1600,
      providerEstimatedCostUSD: (i + 1) * 0.012,
      billedCostUSD: null,
      runCount: i + 1,
      modelCallCount: i + 1,
    }));
    await capture('fixture-usage-chart', '/usage', {
      fixture: fixtures({
        '/api/usage/stats?*': {
          ...raw,
          summary: {
            inputTokens: 33600,
            outputTokens: 11200,
            totalTokens: 44800,
            runCount: 28,
            modelCallCount: 28,
            activeDays: 7,
            providerEstimatedCostUSD: 0.336,
          },
          daily,
          dataRange: { from: '2026-10-13', to: '2026-10-19', activeDays: 7 },
        },
      }),
    });
    const oldConfig = await get('/api/billing/admin/config');
    const changed = await context.request.put(
      'http://127.0.0.1:3107/api/billing/admin/config',
      { data: { enabled: true } },
    );
    assert.equal(changed.status(), 200);
    try {
      await capture('billing-overview-enabled', '/billing');
      await capture('billing-pricing-empty', '/billing', {
        action: async (page) => {
          await page
            .getByRole('button', { name: '套餐对比', exact: true })
            .click();
          await page.waitForLoadState('networkidle');
        },
      });
      await capture('billing-plan-form', '/settings?tab=billing', {
        action: async (page) => {
          await page
            .getByRole('button', { name: '套餐管理', exact: true })
            .click();
          await page
            .getByRole('button', { name: '新建套餐', exact: true })
            .click();
          await page.getByRole('dialog').waitFor();
        },
      });
    } finally {
      const restored = await context.request.put(
        'http://127.0.0.1:3107/api/billing/admin/config',
        { data: { enabled: oldConfig.enabled } },
      );
      assert.equal(restored.status(), 200);
      report.checks.push({
        check: 'isolated billing flag restored',
        status: restored.status(),
      });
    }
  } finally {
    await context.close();
  }
}
