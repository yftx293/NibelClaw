import assert from 'node:assert/strict';

export async function verifyExtras({ browser, state, capture, report }) {
  const admin = await browser.newContext({ storageState: state });
  const backend = 'http://127.0.0.1:3107';
  try {
    const profileName = `隔离验收：档案助理 ${Date.now().toString(36)}`;
    const response = await admin.request.post(`${backend}/api/agent-profiles`, {
      data: {
        prompt_schema_version: 2,
        name: profileName,
        identity_prompt: '整理项目资料、核对证据，未经确认不执行任何外部动作。',
        prompt_mode: 'append',
      },
    });
    assert.equal(response.status(), 201);
    report.checks.push({
      path: '/api/agent-profiles',
      method: 'POST',
      status: response.status(),
      modelInvoked: false,
    });
    const select = async (page) => {
      await page.getByRole('button', { name: new RegExp(profileName) }).click();
    };
    await capture('agent-configured-identity', '/agent-profiles', {
      action: select,
    });
    await capture('agent-configured-capabilities', '/agent-profiles', {
      action: async (page) => {
        await select(page);
        await page.locator('#agent-capabilities').scrollIntoViewIfNeeded();
      },
    });
    const memoryPath = `${backend}/api/memory/workspaces/web%3Amain/items`;
    const memoryTitle = `隔离验收：遗忘操作 ${Date.now().toString(36)}`;
    const memory = await admin.request.post(memoryPath, {
      data: {
        kind: 'fact',
        title: memoryTitle,
        content: '此记录仅用于隔离环境遗忘操作验收。',
        idempotencyKey: crypto.randomUUID(),
      },
    });
    assert.equal(memory.status(), 201);
    await capture('memory-forgotten', '/memory', {
      action: async (page) => {
        await page
          .getByRole('button', { name: new RegExp(memoryTitle) })
          .click();
        await page.getByRole('button', { name: '忘记', exact: true }).click();
        await page
          .getByRole('button', { name: '确认忘记', exact: true })
          .click();
        await page.getByText('已忘记这条工作区记忆', { exact: true }).waitFor();
      },
    });
    await capture('register-320-scrolled', '/register', {
      anonymous: true,
      width: 320,
      height: 640,
      action: async (page) => {
        await page.locator('.auth-footnote').scrollIntoViewIfNeeded();
        const submit = page.getByRole('button', { name: '注册', exact: true });
        assert.equal(await submit.isVisible(), true);
        const box = await submit.boundingBox();
        assert.ok(box.y >= 0 && box.y + box.height <= 640);
      },
    });
    await capture('login-short-desktop', '/login', {
      anonymous: true,
      width: 1440,
      height: 600,
    });
  } finally {
    await admin.close();
  }
}
