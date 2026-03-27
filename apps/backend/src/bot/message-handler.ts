import { proto } from 'baileys';
import { db } from '../config/database';
import { schema } from '@vendedor/database';
import { eq, and, sql } from 'drizzle-orm';
import { Queue } from 'bullmq';
import Redis from 'ioredis';

const { clientes, conversaciones, mensajes, usoMensual, configuracionBot } = schema;

// BullMQ Queue for incoming messages
const messageQueue = new Queue('incoming-messages', {
  connection: new Redis(process.env.REDIS_URL || 'redis://localhost:6379', { maxRetriesPerRequest: null })
});

export const handleIncomingMessage = async (empresaId: string, msg: proto.IWebMessageInfo) => {
  if (!msg.message || !msg.key?.remoteJid || msg.key.fromMe) return;
  const remoteJid = msg.key.remoteJid;

  // Ignorar estados de WhatsApp y Grupos
  if (remoteJid.includes('@broadcast') || remoteJid.includes('@g.us')) {
    return;
  }

  const text = msg.message.conversation || 
               msg.message.extendedTextMessage?.text || 
               msg.message.imageMessage?.caption || "";
  
  if (!text) return;

  const telefono = remoteJid.split('@')[0];

  console.log(`[MSG_HANDLER] Nuevo mensaje de ${telefono} para empresa ${empresaId}`);

  try {
    // 1. Check if bot is active
    const [config] = await db.select({ activo: configuracionBot.activo })
      .from(configuracionBot)
      .where(eq(configuracionBot.empresaId, empresaId))
      .limit(1);

    if (config && !config.activo) {
      console.log(`[MSG_HANDLER] Bot inactivo para empresa ${empresaId}`);
      return;
    }

    // 2. Register/Update customer
    console.log(`[MSG_HANDLER] Registrando/Actualizando cliente ${telefono}...`);
    const [cliente] = await db.insert(clientes)
      .values({
        empresaId,
        telefono,
        nombre: msg.pushName || telefono,
      })
      .onConflictDoUpdate({
        target: [clientes.empresaId, clientes.telefono],
        set: { nombre: msg.pushName || telefono }
      })
      .returning();

    if (!cliente) {
      console.error(`[MSG_HANDLER] Error: No se pudo obtener/crear el cliente ${telefono}`);
      return;
    }

    // 3. Find or create conversation
    console.log(`[MSG_HANDLER] Buscando conversación activa para cliente ${cliente.id}...`);
    let conversacion;
    const existingConversations = await db.select()
      .from(conversaciones)
      .where(and(
        eq(conversaciones.empresaId, empresaId),
        eq(conversaciones.clienteId, cliente.id),
        eq(conversaciones.estado, 'activa')
      ))
      .limit(1);

    if (existingConversations.length > 0) {
      conversacion = existingConversations[0];
      console.log(`[MSG_HANDLER] Conversación existente encontrada: ${conversacion.id}`);
    } else {
      console.log(`[MSG_HANDLER] Creando nueva conversación...`);
      const [newConvo] = await db.insert(conversaciones)
        .values({
          empresaId,
          clienteId: cliente.id,
          estado: 'activa',
        })
        .returning();
      conversacion = newConvo;
      console.log(`[MSG_HANDLER] Nueva conversación creada: ${conversacion.id}`);
    }

    if (!conversacion) {
      console.error(`[MSG_HANDLER] Error: No se pudo obtener/crear la conversación`);
      return;
    }

    // 4. Save message
    const [mensajeRecibido] = await db.insert(mensajes)
      .values({
        conversacionId: conversacion.id,
        emisor: 'cliente',
        contenido: text,
      })
      .returning();

    // 5. Update last activity
    await db.update(conversaciones)
      .set({ fechaUltimoMensaje: sql`now()` })
      .where(eq(conversaciones.id, conversacion.id));

    // 6. Track usage
    const now = new Date();
    const mes = new Date(now.getFullYear(), now.getMonth(), 1);
    await db.insert(usoMensual)
      .values({
        empresaId,
        mes,
        mensajesEnviados: 0,
        mensajesRecibidos: 1,
      })
      .onConflictDoUpdate({
        target: [usoMensual.empresaId, usoMensual.mes],
        set: {
          mensajesRecibidos: sql`${usoMensual.mensajesRecibidos} + 1`,
        },
      });

    // 7. Queue for Worker (IA)
    console.log(`[MSG_HANDLER] Encolando mensaje para IA (Job: process-ai)...`);
    await messageQueue.add('process-ai', {
      empresaId,
      conversacionId: conversacion.id,
      clienteId: cliente.id,
      text,
      to: remoteJid,
      mensajeId: mensajeRecibido.id,
    }, {
      removeOnComplete: true,
      attempts: 3,
    });
    console.log(`[MSG_HANDLER] Mensaje encolado con éxito.`);

  } catch (error) {
    console.error('[HANDLE_MESSAGE_ERROR]', error);
  }
};