// ===========================================
// TYPES COMPARTIDOS - VENDEDOR IA SaaS
// ===========================================

export interface Empresa {
  id: string;
  clerk_user_id: string;
  nombre: string;
  plan_id: string;
  whatsapp_numero: string | null;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ConfiguracionBot {
  empresa_id: string;
  prompt_sistema: string;
  documento_conocimiento: string;
  activo: boolean;
  max_tokens: number;
  temperatura: number;
}

export interface Cliente {
  id: string;
  empresa_id: string;
  nombre: string;
  telefono: string;
  metadata: Record<string, unknown>;
}

export type ConversacionEstado = 'activa' | 'pausada' | 'cerrada' | 'escalada';

export interface Conversacion {
  id: string;
  empresa_id: string;
  cliente_id: string;
  estado: ConversacionEstado;
  fecha_inicio: Date;
  fecha_ultimo_mensaje: Date | null;
}

export type MensajeEmisor = 'cliente' | 'bot' | 'humano';

export interface Mensaje {
  id: string;
  conversacion_id: string;
  emisor: MensajeEmisor;
  contenido: string;
  timestamp: Date;
  metadata: Record<string, unknown> | null;
}

export type WhatsAppStatus = 'connected' | 'disconnected' | 'qr_ready' | 'error';

export interface SesionWhatsApp {
  id: string;
  empresa_id: string;
  session_data: Record<string, unknown> | null;
  status: WhatsAppStatus;
  last_connected_at: Date | null;
}

export interface Plan {
  id: string;
  nombre: string;
  precio_mensual: number;
  limite_mensajes_mes: number;
  limite_conversaciones_activas: number;
  features: Record<string, unknown>;
}

export interface UsoMensual {
  empresa_id: string;
  mes: Date;
  mensajes_enviados: number;
  mensajes_recibidos: number;
}

// IA Provider types
export interface IAProvider {
  generateResponse(prompt: string, config: IAConfig): Promise<IAResponse>;
}

export interface IAConfig {
  maxTokens: number;
  temperature: number;
  provider: 'groq' | 'openrouter';
}

export interface IAResponse {
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}
