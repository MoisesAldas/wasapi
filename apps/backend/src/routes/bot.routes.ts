import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middlewares/auth.middleware';
import { sessionManager } from '../bot/session-manager';
import { db } from '../config/database';
import { schema } from '@vendedor/database';
import { eq } from 'drizzle-orm';
import { EmpresaService } from '../services/empresa.service';

const { empresas, configuracionBot } = schema;

const router: Router = Router();

router.get('/bot/qr', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    // Lazy Init: Asegurar que la empresa exista
    const empresa = await EmpresaService.ensureEmpresa(clerkUserId);

    const status = await sessionManager.getStatus(empresa.id);
    
    // Si la sesión está en memoria, detenerla SOLO si no está lista (para forzar nuevo QR)
    // Sin embargo, si acaba de hacer restoreAll, `connected` es true pero `ready` puede ser falso temporalmente.
    // Podríamos dar un delay o si connected es true, no borrar directamente.
    if (status.connected) {
      await sessionManager.stopSession(empresa.id);
    }

    let qrGenerated = false;
    let currentQR = '';

    await sessionManager.startSession(
      empresa.id,
      empresa.whatsappNumero || '',
      (qr) => {
        currentQR = qr;
        qrGenerated = true;
      }
    );

    let attempts = 0;
    while (!qrGenerated && attempts < 20) {
      await new Promise(resolve => setTimeout(resolve, 500));
      attempts++;
    }

    if (!currentQR) {
      res.status(500).json({ error: 'Error al generar QR' });
      return;
    }

    res.json({ qr: currentQR, empresaId: empresa.id });
  } catch (error) {
    console.error('[QR_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

router.get('/bot/status', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const clerkUserId = req.userId;
    if (!clerkUserId) {
      res.status(401).json({ error: 'No autorizado' });
      return;
    }

    const empresa = await EmpresaService.ensureEmpresa(clerkUserId);

    const status = await sessionManager.getStatus(empresa.id);
    res.json(status);
  } catch (error) {
    console.error('[STATUS_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

router.post('/bot/disconnect', authMiddleware, async (req: AuthRequest, res: Response) => {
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

    await sessionManager.stopSession(empresa.id);
    res.json({ message: 'Desconectado exitosamente' });
  } catch (error) {
    console.error('[DISCONNECT_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

router.put('/bot/config', authMiddleware, async (req: AuthRequest, res: Response) => {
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

    const { promptSistema, documentoConocimiento, activo, maxTokens, temperatura } = req.body;

    await db.insert(configuracionBot)
      .values({
        empresaId: empresa.id,
        promptSistema: promptSistema || '',
        documentoConocimiento: documentoConocimiento || '',
        activo: activo ?? true,
        maxTokens: maxTokens || 500,
        temperatura: temperatura || 0.7,
      })
      .onConflictDoUpdate({
        target: configuracionBot.empresaId,
        set: {
          promptSistema: promptSistema || '',
          documentoConocimiento: documentoConocimiento || '',
          activo: activo ?? true,
          maxTokens: maxTokens || 500,
          temperatura: temperatura || 0.7,
        },
      });

    res.json({ message: 'Configuración actualizada' });
  } catch (error) {
    console.error('[CONFIG_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

router.post('/bot/toggle', authMiddleware, async (req: AuthRequest, res: Response) => {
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

    const { activo } = req.body;

    await db.update(configuracionBot)
      .set({ activo })
      .where(eq(configuracionBot.empresaId, empresa.id));

    res.json({ message: `Bot ${activo ? 'activado' : 'desactivado'}` });
  } catch (error) {
    console.error('[TOGGLE_ERROR]', error);
    res.status(500).json({ error: 'Error interno' });
  }
});

export default router;