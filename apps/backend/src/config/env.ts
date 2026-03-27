import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3001'),
  
  DATABASE_URL: z.string().url(),
  
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  
  CLERK_SECRET_KEY: z.string().min(1),
  CLERK_PUBLISHABLE_KEY: z.string().min(1),
  
  GROQ_API_KEY: z.string().min(1),
  OPENROUTER_API_KEY: z.string().min(1),
  
  BAILEYS_VERSION: z.string().default('2.6.0'),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;