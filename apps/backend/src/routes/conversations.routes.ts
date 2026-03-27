import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { db } from '../config/database';
import { schema } from '@vendedor/database';
import { eq, and, desc, SQL } from 'drizzle-orm';

const { empresas, conversaciones, clientes, mensajes } = schema;

const router: Router = Router();

router.get('/conversations', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    // Explicitly select columns to avoid inference issues with whole row types
    const [empresa] = await db.select({
      id: empresas.id,
      clerkUserId: empresas.clerkUserId
    })
      .from(empresas)
      .where(eq(empresas.clerkUserId, clerkUserId))
      .limit(1);

    if (!empresa) {
      res.status(404).json({ error: 'Empresa no encontrada' });
      return;
    }

    const { estado } = req.query;

    let filters: SQL | undefined = eq(conversaciones.empresaId, empresa.id);
    
    if (estado && typeof estado === 'string') {
      filters = and(filters, eq(conversaciones.estado, estado as any));
    }

    const results = await db.select({
      id: conversaciones.id,
      estado: conversaciones.estado,
      fechaInicio: conversaciones.fechaInicio,
      fechaUltimoMensaje: conversaciones.fechaUltimoMensaje,
      clienteId: conversaciones.clienteId,
      clienteNombre: clientes.nombre,
      clienteTelefono: clientes.telefono,
    })
      .from(conversaciones)
      .innerJoin(clientes, eq(conversaciones.clienteId, clientes.id))
      .where(filters)
      .orderBy(desc(conversaciones.fechaUltimoMensaje));

    res.json(results);
  } catch (error) {
    console.error('[CONVERSATIONS_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

router.get('/conversations/:id/messages', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const [empresa] = await db.select({ id: empresas.id })
      .from(empresas)
      .where(eq(empresas.clerkUserId, clerkUserId))
      .limit(1);

    if (!empresa) {
      res.status(404).json({ error: 'Empresa no encontrada' });
      return;
    }

    const id = req.params.id as string;
    const { limit = 50, offset = 0 } = req.query;

    const [conversacion] = await db.select({ id: conversaciones.id })
      .from(conversaciones)
      .where(and(
        eq(conversaciones.id, id),
        eq(conversaciones.empresaId, empresa.id)
      ))
      .limit(1);

    if (!conversacion) {
      res.status(404).json({ error: 'Conversación no encontrada' });
      return;
    }

    const msgs = await db.select()
      .from(mensajes)
      .where(eq(mensajes.conversacionId, id as string))
      .orderBy(mensajes.timestamp)
      .limit(Number(limit))
      .offset(Number(offset));

    res.json(msgs);
  } catch (error) {
    console.error('[MESSAGES_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

export default router;