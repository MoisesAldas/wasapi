import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../src/schema/index.js';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ Faltó la variable de entorno DATABASE_URL');
  process.exit(1);
}

const sql = postgres(connectionString);
const db = drizzle(sql, { schema });

async function main() {
  console.log('🌱 Poblando base de datos con planes iniciales...');

  const planesBase = [
    {
      nombre: 'Básico',
      precioMensual: 20,
      limiteMensajesMes: 500,
      limiteConversacionesActivas: 50,
      features: { ia_basica: true, soporte: 'email' },
    },
    {
      nombre: 'Pro',
      precioMensual: 40,
      limiteMensajesMes: 2000,
      limiteConversacionesActivas: 200,
      features: { ia_avanzada: true, soporte: 'prioritario', analisis: true },
    },
    {
      nombre: 'Empresa',
      precioMensual: 80,
      limiteMensajesMes: 10000,
      limiteConversacionesActivas: 1000,
      features: { ia_premium: true, soporte: '24/7', whitelabel: true },
    },
  ];

  for (const p of planesBase) {
    await db.insert(schema.planes)
      .values(p)
      // Evitamos conflictos en caso de correr el seed 2 veces asumiendo que el nombre sería único, 
      // pero como está por UUID generaremos duplicados. Lo ideal sería vaciar o revisar primero.
      // Drizzle no tiene onConflictDoNothing fácil sin un constraint UNIQUE, así que solo insertaremos.
      .execute();
  }

  console.log('✅ Planes insertados correctamente.');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Error general =>', err);
  process.exit(1);
});
