import { pgTable, uuid, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';

export const empresas = pgTable('empresas', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkUserId: varchar('clerk_user_id', { length: 255 }).notNull().unique(),
  nombre: varchar('nombre', { length: 255 }).notNull(),
  planId: uuid('plan_id').notNull(),
  whatsappNumero: varchar('whatsapp_numero', { length: 50 }),
  activo: boolean('activo').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type EmpresaInsert = typeof empresas.$inferInsert;
export type EmpresaSelect = typeof empresas.$inferSelect;
