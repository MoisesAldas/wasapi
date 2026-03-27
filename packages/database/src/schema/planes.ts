import { pgTable, uuid, varchar, integer, jsonb } from 'drizzle-orm/pg-core';

export const planes = pgTable('planes', {
  id: uuid('id').primaryKey().defaultRandom(),
  nombre: varchar('nombre', { length: 100 }).notNull(),
  precioMensual: integer('precio_mensual').notNull(),
  limiteMensajesMes: integer('limite_mensajes_mes').notNull(),
  limiteConversacionesActivas: integer('limite_conversaciones_activas').notNull(),
  features: jsonb('features').$type<Record<string, unknown>>().default({}),
});

export type PlanInsert = typeof planes.$inferInsert;
export type PlanSelect = typeof planes.$inferSelect;
