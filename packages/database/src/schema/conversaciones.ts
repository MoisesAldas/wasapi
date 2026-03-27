import { pgTable, uuid, timestamp, varchar } from 'drizzle-orm/pg-core';
import { empresas } from './empresas';
import { clientes } from './clientes';

export const conversacionEstado = varchar('estado', {
  enum: ['activa', 'pausada', 'cerrada', 'escalada'],
});

export const conversaciones = pgTable('conversaciones', {
  id: uuid('id').primaryKey().defaultRandom(),
  empresaId: uuid('empresa_id').notNull().references(() => empresas.id, { onDelete: 'cascade' }),
  clienteId: uuid('cliente_id').notNull().references(() => clientes.id, { onDelete: 'cascade' }),
  estado: conversacionEstado.notNull().default('activa'),
  fechaInicio: timestamp('fecha_inicio', { withTimezone: true }).defaultNow().notNull(),
  fechaUltimoMensaje: timestamp('fecha_ultimo_mensaje', { withTimezone: true }),
});

export type ConversacionInsert = typeof conversaciones.$inferInsert;
export type ConversacionSelect = typeof conversaciones.$inferSelect;
