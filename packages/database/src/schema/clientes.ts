import { pgTable, uuid, varchar, jsonb, unique } from 'drizzle-orm/pg-core';
import { empresas } from './empresas';

export const clientes = pgTable('clientes', {
  id: uuid('id').primaryKey().defaultRandom(),
  empresaId: uuid('empresa_id').notNull().references(() => empresas.id, { onDelete: 'cascade' }),
  nombre: varchar('nombre', { length: 255 }).notNull(),
  telefono: varchar('telefono', { length: 50 }).notNull(),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}),
}, (table) => ({
  uniqueEmpresaTelefono: unique('unique_empresa_telefono').on(table.empresaId, table.telefono),
}));

export type ClienteInsert = typeof clientes.$inferInsert;
export type ClienteSelect = typeof clientes.$inferSelect;
