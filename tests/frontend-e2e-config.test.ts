import { afterEach, expect, test, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

test('E2E server, browser and mocks share an explicitly selected loopback origin', async () => {
  vi.stubEnv('PLAYWRIGHT_BASE_URL', 'http://127.0.0.1:5180');
  const { default: config } = await import('../web/playwright.config');
  const { testOrigin } = await import('../web/tests/e2e/test-origin');
  expect(config.use?.baseURL).toBe(testOrigin);
  expect(testOrigin).toBe('http://127.0.0.1:5180');
  expect(config.webServer).toMatchObject({
    command: 'npm run dev -- --host 127.0.0.1 --port 5180 --strictPort',
    url: `${testOrigin}/tests/e2e/mobile-chat-harness.html`,
    env: { VITE_HMR_CLIENT_PORT: '5180' },
  });
});

test('alternate test port also configures Vite HMR without contacting default port', async () => {
  vi.stubEnv('VITE_HMR_CLIENT_PORT', '5180');
  const { default: config } = await import('../web/vite.config');
  expect(config.server?.hmr).toMatchObject({ clientPort: 5180 });
});

test('default E2E origin remains compatible with existing local setup', async () => {
  vi.stubEnv('PLAYWRIGHT_BASE_URL', '');
  const { testOrigin } = await import('../web/tests/e2e/test-origin');
  expect(testOrigin).toBe('http://127.0.0.1:5173');
});

test('test origin rejects remote sites and credential-bearing or non-root URLs', async () => {
  for (const origin of [
    'https://example.com:5180',
    'http://user:pass@127.0.0.1:5180',
    'http://127.0.0.1:5180/product',
  ]) {
    vi.resetModules();
    vi.stubEnv('PLAYWRIGHT_BASE_URL', origin);
    await expect(import('../web/tests/e2e/test-origin')).rejects.toThrow(
      'loopback',
    );
  }
});
