import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { customType } from 'drizzle-orm/pg-core';
import { empresas } from './empresas';

export const vectorType = customType<{ data: number[]; driverData: string }>({
  dataType() {
    return 'vector(1536)';
  },
  toDriver(value: number[]): string {
    return JSON.stringify(value);
  },
});

export const recursosConocimiento = pgTable('recursos_conocimiento', {
  id: uuid('id').defaultRandom().primaryKey(),
  empresaId: uuid('empresa_id')
    .notNull()
    .references(() => empresas.id, { onDelete: 'cascade' }),
  tipo: text('tipo').notNull(), // 'producto', 'faq', 'politica', 'general'
  contenido: text('contenido').notNull(),
  metadata: text('metadata'), // JSON stringificado si necesitamos guardar URL de imagen, precio, etc
  embedding: vectorType('embedding'),
  actualizadoEn: timestamp('actualizado_en').defaultNow().notNull(),
  creadoEn: timestamp('creado_en').defaultNow().notNull(),
});
