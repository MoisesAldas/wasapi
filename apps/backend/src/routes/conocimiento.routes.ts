import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { db } from '../config/database';
import { schema } from '@vendedor/database';
import { eq, and } from 'drizzle-orm';
import { generarEmbedding } from '../utils/embeddings';
import { EmpresaService } from '../services/empresa.service';

const { recursosConocimiento } = schema;

const router: Router = Router();

// Obtener todos los recursos de conocimiento de una empresa
router.get('/conocimiento', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const empresa = await EmpresaService.ensureEmpresa(clerkUserId);

    const recursos = await db.select({
      id: recursosConocimiento.id,
      tipo: recursosConocimiento.tipo,
      contenido: recursosConocimiento.contenido,
      metadata: recursosConocimiento.metadata,
      actualizadoEn: recursosConocimiento.actualizadoEn,
      creadoEn: recursosConocimiento.creadoEn,
    })
    .from(recursosConocimiento)
    .where(eq(recursosConocimiento.empresaId, empresa.id))
    .orderBy(recursosConocimiento.creadoEn);

    res.json(recursos);
  } catch (error) {
    console.error('[GET_CONOCIMIENTO_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

// Guardar un nuevo recurso y generar su embedding
router.post('/conocimiento', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const empresa = await EmpresaService.ensureEmpresa(clerkUserId);

    const { tipo, contenido, metadata } = req.body;
    
    if (!contenido) {
      res.status(400).json({ error: 'El contenido es requerido' });
      return;
    }

    // 1. Generar el embedding matemático interactuando con OpenAI
    const embedding = await generarEmbedding(contenido);

    // 2. Guardar en Base de Datos Vectorial
    const [nuevoRecurso] = await db.insert(recursosConocimiento)
      .values({
        empresaId: empresa.id,
        tipo: tipo || 'general',
        contenido,
        metadata: metadata ? JSON.stringify(metadata) : null,
        embedding, // Aquí inyectamos el vector
      })
      .returning({ id: recursosConocimiento.id, contenido: recursosConocimiento.contenido });

    res.status(201).json(nuevoRecurso);
  } catch (error: any) {
    console.error('[POST_CONOCIMIENTO_ERROR]', error);
    res.status(500).json({ error: error.message || 'Error interno' });
  }
});

// Eliminar un recurso
router.delete('/conocimiento/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    const recursoId = req.params.id as string;

    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const empresa = await EmpresaService.ensureEmpresa(clerkUserId);

    await db.delete(recursosConocimiento)
      .where(
        and(
          eq(recursosConocimiento.id, recursoId),
          eq(recursosConocimiento.empresaId, empresa.id)
        )
      );

    res.json({ message: 'Recurso eliminado exitosamente' });
  } catch (error) {
    console.error('[DELETE_CONOCIMIENTO_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

export default router;
