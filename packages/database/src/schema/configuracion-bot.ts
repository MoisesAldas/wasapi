import { pgTable, uuid, text, integer, real, boolean, check } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const configuracionBot = pgTable('configuracion_bot', {
  empresaId: uuid('empresa_id').primaryKey().notNull(),
  promptSistema: text('prompt_sistema').notNull(),
  documentoConocimiento: text('documento_conocimiento').notNull(),
  activo: boolean('activo').default(false).notNull(),
  maxTokens: integer('max_tokens').default(500).notNull(),
  temperatura: real('temperatura').default(0.7).notNull(),
}, (table) => ({
  documentoCheck: check('documento_conocimiento_check', sql`char_length(${table.documentoConocimiento}) <= 8000`),
}));

export type ConfiguracionBotInsert = typeof configuracionBot.$inferInsert;
export type ConfiguracionBotSelect = typeof configuracionBot.$inferSelect;
