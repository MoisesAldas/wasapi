import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

export function createGroqClient(apiKey?: string) {
  const key = apiKey ?? process.env.GROQ_API_KEY;

  if (!key) {
    throw new Error('GROQ_API_KEY environment variable is required');
  }

  return createOpenAICompatible({
    baseURL: 'https://api.groq.com/openai/v1',
    apiKey: key,
    name: 'groq',
  });
}
