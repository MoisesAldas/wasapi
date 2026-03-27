// ===========================================
// DATABASE - Drizzle ORM + Supabase
// ===========================================

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema';

export { schema };

export type { DrizzleClient } from './client';

let globalClient: ReturnType<typeof createClient> | undefined;

export function createClient(connectionString?: string) {
  const url = connectionString ?? process.env.DATABASE_URL;

  if (!url) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  const client = postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 5,
  });

  const db = drizzle(client, { schema });

  return {
    client,
    db,
  };
}

export function getDb() {
  if (!globalClient) {
    globalClient = createClient();
  }
  return globalClient.db;
}
