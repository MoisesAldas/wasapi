import { pgTable, uuid, date, integer, unique } from 'drizzle-orm/pg-core';
import { empresas } from './empresas';

export const usoMensual = pgTable('uso_mensual', {
  empresaId: uuid('empresa_id').notNull().references(() => empresas.id, { onDelete: 'cascade' }),
  mes: date('mes', { mode: 'date' }).notNull(),
  mensajesEnviados: integer('mensajes_enviados').default(0).notNull(),
  mensajesRecibidos: integer('mensajes_recibidos').default(0).notNull(),
}, (table) => ({
  uniqueEmpresaMes: unique('unique_empresa_mes').on(table.empresaId, table.mes),
}));

export type UsoMensualInsert = typeof usoMensual.$inferInsert;
export type UsoMensualSelect = typeof usoMensual.$inferSelect;
