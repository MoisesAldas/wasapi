import { sessionManager } from '../bot/session-manager';
import { db } from '../config/database';
import { schema } from '@vendedor/database';
import { sql } from 'drizzle-orm';
import Redis from 'ioredis';

const { usoMensual } = schema;

class WhatsAppService {
  async sendMessage(empresaId: string, to: string, text: string, conversacionId?: string) {
    const socket = sessionManager.getSocket(empresaId);
    if (!socket) {
      throw new Error('WhatsApp no conectado');
    }

    const jid = to.includes('@') ? to : `${to}@s.whatsapp.net`;
    
    // Simulate typing
    await socket.sendPresenceUpdate('composing', jid);
    await new Promise(resolve => setTimeout(resolve, Math.min(text.length * 50, 3000)));
    await socket.sendPresenceUpdate('paused', jid);

    const result = await socket.sendMessage(jid, { text });

    // 1. Persistir el mensaje del BOT en la base de datos
    if (conversacionId) {
      try {
        await db.insert(schema.mensajes)
          .values({
            conversacionId,
            emisor: 'bot',
            contenido: text,
          });
        console.log(`[DB] Mensaje del bot guardado en conversacion ${conversacionId}`);
      } catch (dbError) {
        console.error('[DB_SAVE_ERROR] No se pudo guardar el mensaje del bot:', dbError);
      }
    }

    // 2. Track usage
    const now = new Date();
    const mes = new Date(now.getFullYear(), now.getMonth(), 1);
    
    await db.insert(usoMensual)
      .values({
        empresaId,
        mes,
        mensajesEnviados: 1,
        mensajesRecibidos: 0,
      })
      .onConflictDoUpdate({
        target: [usoMensual.empresaId, usoMensual.mes],
        set: {
          mensajesEnviados: sql`${usoMensual.mensajesEnviados} + 1`,
        },
      });

    return result;
  }

  async subscribeToOutgoing() {
    const sub = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    sub.subscribe('outgoing-messages');

    sub.on('message', async (channel, message) => {
      if (channel === 'outgoing-messages') {
        try {
          const { empresaId, to, text, conversacionId } = JSON.parse(message);
          await this.sendMessage(empresaId, to, text, conversacionId);
          console.log(`[OUTGOING] Mensaje enviado para ${empresaId} a ${to}`);
        } catch (err) {
          console.error('[OUTGOING_ERROR]', err);
        }
      }
    });
  }
}

export const whatsappService = new WhatsAppService();