import postgres from 'postgres';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '../../apps/backend/.env') });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

const sql = postgres(connectionString);

async function main() {
  console.log('Comprobando extensión pgvector...');
  await sql`CREATE EXTENSION IF NOT EXISTS vector;`;
  
  console.log('Creando tabla recursos_conocimiento...');
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS "recursos_conocimiento" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "empresa_id" uuid NOT NULL,
      "tipo" text NOT NULL,
      "contenido" text NOT NULL,
      "metadata" text,
      "embedding" vector(1536),
      "actualizado_en" timestamp DEFAULT now() NOT NULL,
      "creado_en" timestamp DEFAULT now() NOT NULL
    );
  `);

  console.log('Creando Foreign Key...');
  try {
    await sql.unsafe(`
      ALTER TABLE "recursos_conocimiento" ADD CONSTRAINT "recursos_conocimiento_empresa_id_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."empresas"("id") ON DELETE cascade ON UPDATE no action;
    `);
  } catch(e: any) {
    if (!e.message.includes('already exists')) {
      throw e;
    }
  }

  console.log('Migración completada con éxito.');
  process.exit(0);
}

main().catch(console.error);
