import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

export type DrizzleClient = ReturnType<typeof drizzle<typeof schema>>;