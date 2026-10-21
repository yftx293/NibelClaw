import type { Model } from '@earendil-works/pi-ai';
import { getModel } from '@earendil-works/pi-ai/compat';
import type { ModelRuntime } from '@earendil-works/pi-coding-agent';

export type PiProviderResolution = {
  providerId: string;
  modelId: string;
  model: Model<any>;
};

export type ModelApiProtocol =
  | 'anthropic-messages'
  | 'openai-completions'
  | 'openai-responses';

export function resolveModelApiProtocol(value?: string): ModelApiProtocol {
  if (value === undefined || value === '') return 'anthropic-messages';
  if (
    value === 'anthropic-messages' ||
    value === 'openai-completions' ||
    value === 'openai-responses'
  )
    return value;
  throw new Error(`Unsupported model API protocol: ${value}`);
}

function splitModelRef(value: string): { providerId: string; modelId: string } {
  const slash = value.indexOf('/');
  if (slash <= 0 || slash === value.length - 1) {
    return { providerId: 'anthropic', modelId: value };
  }
  return {
    providerId: value.slice(0, slash),
    modelId: value.slice(slash + 1),
  };
}

/**
 * Bridge the existing NibelClaw provider env contract to Pi ModelRuntime.
 * Custom Anthropic-compatible endpoints are registered as a separate provider
 * so Pi's built-in Anthropic catalog and credentials remain untouched.
 */
export async function resolvePiProvider(
  modelRuntime: ModelRuntime,
  input: {
    apiProtocol?: ModelApiProtocol;
    model?: string;
    endpointKind?: 'official' | 'custom';
    baseUrl?: string;
    apiKey?: string;
  },
): Promise<PiProviderResolution> {
  const rawModel = input.model?.trim() || '';
  const api = resolveModelApiProtocol(input.apiProtocol);
  if (api !== 'anthropic-messages') {
    if (!rawModel) throw new Error('请填写模型名称');
    if (!input.baseUrl?.trim()) throw new Error('请填写模型服务 Base URL');
    const providerId = `miniclaw-${api}`;
    // A gateway model ID (e.g. vendor/model) is opaque. It must not be split
    // into a Pi catalog provider/model reference.
    modelRuntime.registerProvider(providerId, {
      name: 'OpenAI compatible service',
      baseUrl: input.baseUrl.trim(),
      api,
      ...(input.apiKey?.trim()
        ? { apiKey: input.apiKey.trim().replace(/^Bearer\s+/i, '') }
        : {}),
      models: [
        {
          id: rawModel,
          name: rawModel,
          api,
          reasoning: false,
          input: ['text', 'image'],
          cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
          contextWindow: 128_000,
          maxTokens: 8192,
          ...(api === 'openai-completions'
            ? {
                compat: {
                  supportsStore: false,
                  supportsDeveloperRole: false,
                  supportsReasoningEffort: false,
                  maxTokensField: 'max_tokens' as const,
                },
              }
            : {}),
        },
      ],
    });
    const model = modelRuntime.getModel(providerId, rawModel);
    if (!model) throw new Error(`Model registration failed: ${rawModel}`);
    return { providerId, modelId: rawModel, model };
  }
  if (!rawModel && input.endpointKind !== 'custom' && !input.baseUrl?.trim()) {
    const defaultModel = modelRuntime.getModels('anthropic')[0];
    if (!defaultModel) {
      throw new Error(
        'Pi has no built-in Anthropic model. Configure ANTHROPIC_MODEL or Pi models.json.',
      );
    }
    if (input.apiKey?.trim()) {
      await modelRuntime.setRuntimeApiKey('anthropic', input.apiKey.trim());
    }
    return {
      providerId: defaultModel.provider,
      modelId: defaultModel.id,
      model: defaultModel,
    };
  }
  const split = splitModelRef(rawModel || 'claude-sonnet');
  const custom = input.endpointKind === 'custom' || !!input.baseUrl?.trim();
  const providerId = custom ? `miniclaw-${split.providerId}` : split.providerId;

  if (custom) {
    if (!input.baseUrl?.trim()) {
      throw new Error('Pi custom provider requires ANTHROPIC_BASE_URL');
    }
    if (!rawModel) {
      throw new Error('Pi custom provider requires ANTHROPIC_MODEL');
    }
    modelRuntime.registerProvider(providerId, {
      name: `NibelClaw ${split.providerId} compatible provider`,
      baseUrl: input.baseUrl.trim(),
      api: 'anthropic-messages',
      ...(input.apiKey?.trim() ? { apiKey: input.apiKey.trim() } : {}),
      models: [
        {
          id: split.modelId,
          name: split.modelId,
          api: 'anthropic-messages',
          reasoning: true,
          input: ['text', 'image'],
          cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
          contextWindow: 200_000,
          maxTokens: 32_000,
        },
      ],
    });
  } else if (input.apiKey?.trim() && providerId === 'anthropic') {
    await modelRuntime.setRuntimeApiKey('anthropic', input.apiKey.trim());
  }

  const model =
    modelRuntime.getModel(providerId, split.modelId) ||
    (custom
      ? undefined
      : (
          getModel as unknown as (provider: string, model: string) => Model<any>
        )(providerId, split.modelId));
  if (!model) {
    throw new Error(
      `Pi model not found: ${providerId}/${split.modelId}. Configure ANTHROPIC_MODEL or Pi models.json.`,
    );
  }
  return { providerId, modelId: split.modelId, model };
}
