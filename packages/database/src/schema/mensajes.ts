import { pgTable, uuid, text, timestamp, varchar, jsonb } from 'drizzle-orm/pg-core';
import { conversaciones } from './conversaciones';

export const mensajeEmisor = varchar('emisor', {
  enum: ['cliente', 'bot', 'humano'],
});

export const mensajes = pgTable('mensajes', {
  id: uuid('id').primaryKey().defaultRandom(),
  conversacionId: uuid('conversacion_id').notNull().references(() => conversaciones.id, { onDelete: 'cascade' }),
  emisor: mensajeEmisor.notNull(),
  contenido: text('contenido').notNull(),
  timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow().notNull(),
  metadata: jsonb('metadata').$type<Record<string, unknown>>(),
});

export type MensajeInsert = typeof mensajes.$inferInsert;
export type MensajeSelect = typeof mensajes.$inferSelect;
