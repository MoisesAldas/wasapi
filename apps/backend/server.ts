import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './src/config/env';
import botRoutes from './src/routes/bot.routes';
import conversationsRoutes from './src/routes/conversations.routes';
import empresasRoutes from './src/routes/empresas.routes';
import conocimientoRoutes from './src/routes/conocimiento.routes';
import { whatsappService } from './src/services/whatsapp.service';
import { sessionManager } from './src/bot/session-manager';
import './src/worker/ai-worker'; // 🚀 Iniciar Worker de BullMQ

const app: express.Express = express();
const PORT = env.PORT;

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
app.use('/api/', limiter);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    sessionsActive: 0,
  });
});

// API routes
app.use('/api', botRoutes);
app.use('/api', conversationsRoutes);
app.use('/api', empresasRoutes);
app.use('/api', conocimientoRoutes);

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  // Subscribe to Worker responses (outgoing-messages Redis pub/sub)
  await whatsappService.subscribeToOutgoing();
  console.log('📨 Subscribed to outgoing-messages channel');

  // Restaurar todas las sesiones guardadas en Redis
  await sessionManager.restoreAll();
  console.log('🔄 Sesiones de WhatsApp restauradas');
});

export default app;