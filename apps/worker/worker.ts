// ===========================================
// WORKER - BullMQ + IA (FASE 3)
// ===========================================

import { Worker } from 'bullmq';
import { logger } from '../../packages/utils/src/index.js';

const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';

const connection = {
  url: REDIS_URL,
};

// Worker processor
const worker = new Worker(
  'incoming-messages',
  async (job) => {
    const { empresaId, mensaje } = job.data;

    logger.info({ empresaId, mensaje }, 'Procesando mensaje entrante');

    // TODO: Implementar lógica de IA (FASE 3)
    // 1. Obtener configuración de la empresa
    // 2. Construir prompt con historial + documento
    // 3. Llamar a Groq/OpenRouter
    // 4. Guardar respuesta en DB
    // 5. Publicar en outgoing-messages

    return { processed: true, timestamp: new Date().toISOString() };
  },
  {
    connection,
    concurrency: 5,
    limiter: {
      max: 10,
      duration: 1000, // 1 segundo
    },
  }
);

worker.on('completed', (job) => {
  logger.info({ jobId: job.id }, 'Trabajo completado');
});

worker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, error: err.message }, 'Trabajo fallido');
});

logger.info('🤖 Worker iniciado - escuchando cola incoming-messages');

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('Cerrando worker...');
  await worker.close();
  process.exit(0);
});
