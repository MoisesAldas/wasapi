import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { db } from '../config/database';
import { schema } from '@vendedor/database';
import { eq } from 'drizzle-orm';
import { EmpresaService } from '../services/empresa.service';

const { empresas, planes } = schema;

const router: Router = Router();

router.post('/empresas/sync', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;

    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const empresa = await EmpresaService.ensureEmpresa(clerkUserId);
    res.json({ status: 'synced', empresa });
  } catch (error) {
    console.error('[SYNC ERROR]', error);
    res.status(500).json({ error: 'Failed to sync user data' });
  }
});

router.get('/empresas/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const empresa = await EmpresaService.ensureEmpresa(clerkUserId);

    const [plan] = await db.select().from(planes).where(eq(planes.id, empresa.planId)).limit(1);
    const [config] = await db.select().from(schema.configuracionBot).where(eq(schema.configuracionBot.empresaId, empresa.id)).limit(1);
    
    // Sumar uso del mes
    const resultUso = await db.select({
      mensajesEnviados: schema.usoMensual.mensajesEnviados,
      mensajesRecibidos: schema.usoMensual.mensajesRecibidos
    })
    .from(schema.usoMensual)
    .where(eq(schema.usoMensual.empresaId, empresa.id));
    
    let sumEnviados = 0;
    let sumRecibidos = 0;
    
    // Simplificado para el mes actual o total según el requerimiento. Aquí mostramos el total de la tabla usoMensual
    resultUso.forEach(u => {
      sumEnviados += u.mensajesEnviados;
      sumRecibidos += u.mensajesRecibidos;
    });

    res.json({
      nombreEmpresa: empresa.nombre,
      perfilCompletado: !empresa.nombre?.startsWith('Empresa de '),
      botActivo: config?.activo || false,
      mensajesEnviados: sumEnviados,
      mensajesRecibidos: sumRecibidos,
      limiteMensajes: plan?.limiteMensajesMes || 0,
      nombrePlan: plan?.nombre || 'Desconocido',
      whatsappNumero: empresa.whatsappNumero,
      promptSistema: config?.promptSistema || '',
      documentoConocimiento: config?.documentoConocimiento || '',
      maxTokens: config?.maxTokens || 500,
      temperatura: config?.temperatura || 0.7
    });
  } catch (error) {
    console.error('[GET ME ERROR]', error);
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
});

router.put('/empresas', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const { nombre } = req.body;
    if (!nombre) {
      res.status(400).json({ error: 'El nombre es requerido' });
      return;
    }

    const empresa = await EmpresaService.ensureEmpresa(clerkUserId);

    const [updated] = await db.update(empresas)
      .set({ nombre })
      .where(eq(empresas.id, empresa.id))
      .returning();

    res.json(updated);
  } catch (error) {
    console.error('[UPDATE EMPRESA ERROR]', error);
    res.status(500).json({ error: 'Error al actualizar la empresa' });
  }
});

export default router;
