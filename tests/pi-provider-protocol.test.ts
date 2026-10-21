import { expect, test, vi } from 'vitest';
import { resolvePiProvider } from '../container/agent-runner/src/runtime/pi/pi-provider.js';
import {
  UnifiedProviderCreateSchema,
  UnifiedProviderPatchSchema,
} from '../src/schemas.js';

test.each(['openai-completions', 'openai-responses'] as const)(
  'registers %s without stripping slashes from the service model ID',
  async (apiProtocol) => {
    let registered: any;
    const runtime = {
      registerProvider: vi.fn((_id, config) => {
        registered = config;
      }),
      getModel: vi.fn((provider, id) => ({
        ...registered.models[0],
        provider,
        id,
      })),
    };
    const result = await resolvePiProvider(
      runtime as any,
      {
        model: 'vendor/model-v1',
        baseUrl: 'http://127.0.0.1:1234/v1',
        apiKey: 'fixture-key',
        apiProtocol,
      } as any,
    );
    expect(runtime.registerProvider).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        api: apiProtocol,
        baseUrl: 'http://127.0.0.1:1234/v1',
        models: [
          expect.objectContaining({ id: 'vendor/model-v1', api: apiProtocol }),
        ],
      }),
    );
    expect(result.modelId).toBe('vendor/model-v1');
  },
);

test('legacy Anthropic configurations retain their protocol and model resolution', async () => {
  const runtime = {
    registerProvider: vi.fn(),
    getModel: vi.fn((provider, id) => ({ provider, id })),
  };
  await resolvePiProvider(runtime as any, {
    model: 'claude-test',
    baseUrl: 'https://anthropic.example.test',
    apiKey: 'fixture-key',
  });
  expect(runtime.registerProvider).toHaveBeenCalledWith(
    'miniclaw-anthropic',
    expect.objectContaining({ api: 'anthropic-messages' }),
  );
});

test('provider HTTP schemas retain supported protocols and reject unknown protocols', () => {
  const input = {
    name: 'Generic',
    type: 'third_party',
    apiProtocol: 'openai-completions',
    anthropicBaseUrl: 'https://gateway.example.test/v1',
    anthropicModel: 'model',
    anthropicAuthToken: 'fixture-key',
  };
  expect(UnifiedProviderCreateSchema.parse(input)).toMatchObject({
    apiProtocol: 'openai-completions',
  });
  expect(
    UnifiedProviderPatchSchema.parse({ apiProtocol: 'openai-responses' }),
  ).toMatchObject({ apiProtocol: 'openai-responses' });
  expect(
    UnifiedProviderCreateSchema.safeParse({ ...input, apiProtocol: 'unknown' })
      .success,
  ).toBe(false);
});
