// ===========================================
// AI - Clientes Groq y OpenRouter
// ===========================================

export { createGroqClient } from './groq-client.js';
export { createOpenRouterClient } from './openrouter-client.js';
export { generatePrompt } from './prompt-engine.js';
export { generateText } from 'ai';

export type { IAProvider, IAConfig, IAResponse } from '@vendedor/types';
