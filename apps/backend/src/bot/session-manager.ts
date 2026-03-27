import makeWASocket, { 
  DisconnectReason, 
  Browsers,
  useMultiFileAuthState,
  fetchLatestBaileysVersion
} from 'baileys';
import Redis from 'ioredis';

const logger = {
  debug: (obj: object, msg: string) => console.log(`[DEBUG] ${msg}`, obj),
  info: (obj: object, msg: string) => console.log(`[INFO] ${msg}`, obj),
  warn: (obj: object, msg: string) => console.log(`[WARN] ${msg}`, obj),
};

interface SessionData {
  empresaId: string;
  phone: string;
}

interface BaileysSession {
  socket: ReturnType<typeof makeWASocket>;
  qrCallback?: (qr: string) => void;
  ready: boolean;
}

/**
 * Standardized key for Redis metadata/creds
 */
function getRedisKey(empresaId: string, type: 'meta' | 'creds' = 'meta'): string {
  return `wa:session:${empresaId}:${type}`;
}

    // No custom redis function, using useMultiFileAuthState

export class SessionManager {
  private sessions: Map<string, BaileysSession> = new Map();
  private redis: Redis;
  
  constructor(redisUrl: string = process.env.REDIS_URL ?? 'redis://localhost:6379') {
    this.redis = new Redis(redisUrl);
  }

  async startSession(empresaId: string, phone: string, onQR: (qr: string) => void): Promise<void> {
    logger.info({ empresaId }, 'Iniciando sesión Baileys');

    const existingSession = this.sessions.get(empresaId);
    if (existingSession) {
      existingSession.socket.ev.removeAllListeners('connection.update');
      existingSession.socket.end(undefined);
    }

    // Save metadata for restoration on restart
    const sessionData: SessionData = { empresaId, phone };
    await this.redis.set(getRedisKey(empresaId, 'meta'), JSON.stringify(sessionData));

    const { state, saveCreds } = await useMultiFileAuthState(`./sessions/${empresaId}`);
    const { version, isLatest } = await fetchLatestBaileysVersion();
    logger.info({ version, isLatest }, 'Usando version de WA Web');

    const socket = makeWASocket({
      version,
      auth: state,
      printQRInTerminal: false,
      browser: Browsers.windows('Desktop'),
    });

    const session: BaileysSession = {
      socket,
      qrCallback: onQR,
      ready: false,
    };

    socket.ev.on('creds.update', saveCreds);

    socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        logger.info({ empresaId }, 'QR recibido');
        onQR(qr);
      }

      if (connection === 'close') {
        const reason = (lastDisconnect?.error as any)?.output?.statusCode || (lastDisconnect?.error as any)?.statusCode;
        const shouldReconnect = reason !== DisconnectReason.loggedOut;

        logger.warn({ empresaId, reason }, 'Conexión cerrada');

        if (shouldReconnect) {
          // Re-intentar después de un pequeño delay
          setTimeout(() => this.startSession(empresaId, phone, onQR), 5000);
        } else {
          await this.stopSession(empresaId);
        }
      }

      if (connection === 'open') {
        logger.info({ empresaId }, 'Sesión conectada');
        session.ready = true;
      }
    });

    socket.ev.on('messages.upsert', async (m) => {
      if (m.type === 'notify') {
        const { handleIncomingMessage } = await import('./message-handler.js');
        for (const msg of m.messages) {
          await handleIncomingMessage(empresaId, msg);
        }
      }
    });

    this.sessions.set(empresaId, session);
  }

  async stopSession(empresaId: string): Promise<void> {
    const session = this.sessions.get(empresaId);
    if (session) {
      session.socket.end(undefined);
      this.sessions.delete(empresaId);
    }
    
    // Clear Redis data for this specific empresa
    const keys = await this.redis.keys(`wa:session:${empresaId}:*`);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
    logger.info({ empresaId }, 'Sesion detenida y datos eliminados de Redis');
  }

  async getStatus(empresaId: string): Promise<{ connected: boolean; ready: boolean }> {
    const session = this.sessions.get(empresaId);
    return {
      connected: !!session,
      ready: session?.ready ?? false,
    };
  }

  async restoreAll(): Promise<void> {
    const keys = await this.redis.keys('wa:session:*:meta');
    logger.info({ count: keys.length }, 'Buscando sesiones para restaurar');
    
    for (const key of keys) {
      try {
        const data = await this.redis.get(key);
        if (data) {
          const { empresaId, phone }: SessionData = JSON.parse(data);
          await this.startSession(empresaId, phone, () => {});
        }
      } catch (err) {
        logger.warn({ key, err }, 'Falló restauración de sesión');
      }
    }
  }

  getSocket(empresaId: string): ReturnType<typeof makeWASocket> | undefined {
    return this.sessions.get(empresaId)?.socket;
  }
}

export const sessionManager = new SessionManager();