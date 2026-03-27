import { pgTable, uuid, timestamp, varchar, jsonb } from 'drizzle-orm/pg-core';
import { empresas } from './empresas';

export const sesionStatus = varchar('status', {
  enum: ['connected', 'disconnected', 'qr_ready', 'error'],
});

export const sesionesWhatsApp = pgTable('sesiones_whatsapp', {
  id: uuid('id').primaryKey().defaultRandom(),
  empresaId: uuid('empresa_id').notNull().unique().references(() => empresas.id, { onDelete: 'cascade' }),
  sessionData: jsonb('session_data').$type<Record<string, unknown>>(),
  status: sesionStatus.notNull().default('disconnected'),
  lastConnectedAt: timestamp('last_connected_at', { withTimezone: true }),
});

export type SesionWhatsAppInsert = typeof sesionesWhatsApp.$inferInsert;
export type SesionWhatsAppSelect = typeof sesionesWhatsApp.$inferSelect;
