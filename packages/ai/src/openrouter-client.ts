import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

export function createOpenRouterClient(apiKey?: string) {
  const key = apiKey ?? process.env.OPENROUTER_API_KEY;

  if (!key) {
    throw new Error('OPENROUTER_API_KEY environment variable is required');
  }

  return createOpenAICompatible({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: key,
    name: 'openrouter',
  });
}
