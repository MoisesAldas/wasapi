import { db } from '../config/database';
import { schema } from '@vendedor/database';
import { eq } from 'drizzle-orm';

const { empresas, planes, configuracionBot } = schema;

export class EmpresaService {
  /**
   * Asegura que exista una empresa para el usuario de Clerk.
   * Si no existe, la crea con valores por defecto.
   */
  static async ensureEmpresa(clerkUserId: string) {
    // 1. Buscar empresa existente
    const [existing] = await db.select()
      .from(empresas)
      .where(eq(empresas.clerkUserId, clerkUserId))
      .limit(1);

    if (existing) {
      return existing;
    }

    // 2. Si no existe, crear una nueva
    console.log(`[EmpresaService] Creando nueva empresa para: ${clerkUserId}`);
    
    // Obtener el plan Básico por defecto
    const [freePlan] = await db.select()
      .from(planes)
      .where(eq(planes.nombre, 'Básico'))
      .limit(1);

    if (!freePlan) {
      throw new Error('Configuración de base de datos incompleta: No se encontró el plan Básico');
    }

    const nombreDefault = `Empresa de ${clerkUserId.slice(-6)}`;

    // Insertar empresa
    const [newEmpresa] = await db.insert(empresas).values({
      clerkUserId,
      nombre: nombreDefault,
      planId: freePlan.id,
    }).returning();

    // Insertar configuración inicial del bot
    await db.insert(configuracionBot).values({
      empresaId: newEmpresa.id,
      promptSistema: 'Eres un asistente experto y cordial, listo para guiar a nuestros clientes.',
      documentoConocimiento: 'Escribe aquí la información central de tus productos...',
      activo: false,
      maxTokens: 500,
      temperatura: 0.7
    });

    return newEmpresa;
  }
}
