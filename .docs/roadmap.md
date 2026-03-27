# 🗺️ Roadmap — Vendedor IA SaaS (WhatsApp + Baileys)

**Stack:** Node.js + Express (Backend) · **Next.js** (Frontend) · **Clerk** (Auth) · Supabase PostgreSQL + Realtime (DB) · **Drizzle ORM** · Redis (Sesiones + BullMQ) · Groq/OpenRouter (IA)

---

## ⚠️ Deuda Técnica Documentada

### 🔴 DT-1: Baileys como conector de WhatsApp
Ingeniería inversa de WhatsApp Web. Meta banea números sin aviso. OK para MVP (≤10 empresas). **Migración:** WhatsApp Cloud API. Abstraer detrás de `IWhatsAppProvider`.

### 🟡 DT-2: Backend single-instance
SessionManager en memoria. No escala a 2+ instancias. **Migración:** Microservicio dedicado + Redis pub/sub.

### 🟡 DT-3: Documento de conocimiento TEXT plano
>4000 palabras satura contexto LLM. **Migración:** RAG con pgvector.

---

## FASE 0: Scaffolding del Monorepo (Día 1)

- [x] `package.json` raíz con pnpm workspaces (`apps/*`, `packages/*`)
- [x] `apps/backend/` — Node.js + TypeScript + Express
- [x] `apps/worker/` — Node.js + TypeScript (standalone)
- [x] `apps/frontend/` — Next.js (`npx create-next-app@latest`) + **Clerk** (`@clerk/nextjs`)
- [x] `packages/types/` — Interfaces compartidas
- [x] `packages/database/` — **Drizzle ORM** schema + cliente Supabase (solo conexión PG)
- [x] `packages/utils/` — Logger (pino) + helpers
- [x] `packages/ai/` — Clientes Groq y OpenRouter
- [x] `tsconfig.json` base con aliases (`@vendedor/types`, `@vendedor/database`)
- [x] `.gitignore`, `.env.example`, `docker-compose.yml` (Redis + PostgreSQL local)
- [x] `infrastructure/docker/backend.Dockerfile`, `worker.Dockerfile`
- [x] Verificar `pnpm install` + `tsc --noEmit` compila sin errores

---

## FASE 1: Schema con Drizzle ORM + DB Multitenant (Días 2-4)

**Meta:** Schema definido en TypeScript con Drizzle, migrations generadas, RLS activo, tablas de planes desde el inicio.

> [!CAUTION]
> RLS debe activarse desde el inicio. Un bug podría exponer datos entre empresas.

### Drizzle ORM Setup

- [x] Instalar `drizzle-orm` + `drizzle-kit` + `postgres` (driver)
- [x] Configurar `drizzle.config.ts` apuntando a Supabase PostgreSQL (connection string)
- [x] Definir schema en `packages/database/schema/`:

#### Tablas (definidas en TypeScript con Drizzle)

- [x] `empresas` — id UUID PK, nombre, clerk_user_id (referencia al usuario de Clerk), plan_id FK, whatsapp_numero, activo, created_at, updated_at
- [x] `configuracion_bot` — empresa_id FK, prompt_sistema, documento_conocimiento (CHECK ≤8000 chars), activo, max_tokens DEFAULT 500, temperatura DEFAULT 0.7
- [x] `clientes` — empresa_id FK, nombre, telefono, metadata JSONB, UNIQUE(empresa_id, telefono)
- [x] `conversaciones` — empresa_id FK, cliente_id FK, estado ENUM['activa','pausada','cerrada','escalada'], fecha_inicio, fecha_ultimo_mensaje
- [x] `mensajes` — conversacion_id FK, emisor ENUM['cliente','bot','humano'], contenido, timestamp, metadata JSONB
- [x] `sesiones_whatsapp` — empresa_id FK UNIQUE, session_data JSONB, status ENUM, last_connected_at
- [x] `planes` — nombre, precio_mensual, limite_mensajes_mes, limite_conversaciones_activas, features JSONB
- [x] `uso_mensual` — empresa_id FK, mes DATE, mensajes_enviados, mensajes_recibidos, UNIQUE(empresa_id, mes)

#### Migrations y Seguridad

- [x] `drizzle-kit generate` → genera SQL de migración automáticamente
- [x] `drizzle-kit push` → aplica a Supabase
- [x] Activar **RLS** en todas las tablas (SQL adicional post-migration)
- [x] Políticas RLS filtran por `empresa_id` (el backend/worker pasan el `empresa_id` extraído del JWT de Clerk)
- [x] Índices en: `mensajes(conversacion_id, timestamp)`, `clientes(empresa_id, telefono)`, `conversaciones(empresa_id, estado)`
- [x] `ON DELETE CASCADE` en FKs hacia `empresas`
- [x] Insertar planes iniciales: Básico ($20, 500 msgs), Pro ($40, 2000 msgs), Empresa ($80, ilimitado)
- [x] Script `scripts/seed-database.ts` usando Drizzle para insertar datos de prueba

### Consideraciones

- **Drizzle** genera migrations SQL que puedes revisar antes de aplicar. Usa `drizzle-kit generate` → revisa SQL → `drizzle-kit push`.
- **`clerk_user_id`** en `empresas` vincula el usuario de Clerk con su empresa en tu DB. Cuando Clerk autentica, obtienes el `userId` del JWT y buscas la empresa asociada.
- `service_role` de Supabase solo se usa para operaciones internas (backend/worker). El frontend NO habla directo con Supabase para queries, solo para Realtime.

---

## FASE 2: Backend API + Baileys + Redis (Días 5-10)

**Meta:** Express que levanta sesiones Baileys, persiste en Redis, encola mensajes. Worker→Backend vía **Redis pub/sub**.

> [!WARNING]
> **DT-2:** Backend corre como instancia única. Documentado como deuda técnica.

### 2A — Servidor y Middleware

- [x] `config/env.ts` — Validar env vars con `zod`
- [x] `config/database.ts` — Instancia Drizzle conectada a Supabase PG
- [x] `server.ts` — Express con CORS, helmet, rate-limiting
- [x] `middlewares/error.middleware.ts` — Handler global
- [x] `middlewares/auth.middleware.ts` — **Verificar JWT de Clerk** (usar `@clerk/express` o verificar manualmente con JWKS)
- [x] `GET /health` → `{ status: 'ok', sessionsActive: N }`

### 2B — Sesiones Baileys (⚠️ +3 días buffer)

- [x] `bot/baileys.ts` — Factory de instancias Baileys
- [x] **Adaptador sesión Redis** — Credenciales en Redis, NO filesystem
- [x] `bot/session-manager.ts`: startSession, stopSession, getStatus, restoreAll
- [x] Reconexión con backoff exponencial (máx 5 reintentos)
- [x] Error 401 → borrar creds Redis, actualizar DB, notificar frontend
- [x] Interfaz `IWhatsAppProvider` (DT-1)

### 2C — Recepción, Encolado y Envío

- [x] `bot/message-handler.ts`:
  - [x] Escuchar `messages.upsert`, filtrar propios/grupos/broadcast
  - [x] Guardar mensaje con **Drizzle** (insert en `mensajes`)
  - [x] Upsert conversación y cliente con Drizzle
  - [x] Incrementar `uso_mensual`
  - [x] Encolar en BullMQ (`incoming-messages`). NO procesar IA aquí
- [x] `services/whatsapp.service.ts`:
  - [x] `sendPresenceUpdate('composing')` + delay proporcional (1.5-5s) + enviar
  - [x] Incrementar `uso_mensual.mensajes_enviados`
- [x] **Suscribirse a Redis `outgoing-messages`** — recibir respuesta del worker, enviar por Baileys

### 2D — Endpoints API REST

- [x] ~~`POST /api/auth/register`~~ — ❌ Eliminado (Clerk maneja registro)
- [x] ~~`POST /api/auth/login`~~ — ❌ Eliminado (Clerk maneja login)
- [x] `GET /api/bot/qr` — QR en base64 (protegido por JWT Clerk)
- [x] `GET /api/bot/status` — Estado sesión
- [x] `POST /api/bot/disconnect` — Desconectar WhatsApp
- [x] `GET /api/conversations` — Listar (empresa_id del JWT Clerk)
- [x] `GET /api/conversations/:id/messages` — Mensajes
- [x] `PUT /api/bot/config` — Actualizar prompt + documento
- [x] `POST /api/bot/toggle` — Activar/desactivar bot

### Consideraciones

- **Auth simplificada:** Clerk genera JWT → el middleware del backend lo verifica → extrae `userId` → busca `empresas.clerk_user_id` con Drizzle → obtiene `empresa_id`. Todo el resto de queries usa ese `empresa_id`.
- **Drizzle queries** son type-safe: `db.select().from(mensajes).where(eq(mensajes.conversacionId, id))`.

---

## FASE 3: Worker de IA (Días 11-13)

### 3A — Infraestructura

- [x] BullMQ Worker escuchando `incoming-messages`
- [x] Misma instancia Redis + conexión Drizzle a Supabase PG
- [x] Reintentos 3 max + DLQ
- [x] Verificar `uso_mensual` antes de procesar (Drizzle query)

### 3B — Motor de IA

- [x] `packages/ai/groq-client.ts` + `openrouter-client.ts` (fallback)
- [x] `packages/ai/prompt-engine.ts`: system prompt + documento + historial + guardrails
- [x] `ai-worker.ts`: job → config empresa (Drizzle) → prompt → IA → guardar respuesta (Drizzle) → **publicar en Redis `outgoing-messages`**
- [x] Si IA falla → mensaje genérico

### 3C — Límites

- [x] Timeout 15s, máx 500 tokens, loggear todo

### 3D — Estrategias de Contexto Largo

- [ ] **Resumidor de Memoria Automático:** Cuando la conversación supere los 15 mensajes, generar un resumen ejecutivo para comprimir el contexto sin perder el hilo.

---

## FASE 4: Frontend Next.js + Clerk (Días 14-17)

**Meta:** Dashboard con auth de Clerk, Supabase Realtime para conversaciones en vivo.

### 4A — Auth con Clerk

- [x] Instalar `@clerk/nextjs`
- [x] `ClerkProvider` en `layout.tsx` raíz
- [x] `app/(auth)/sign-in/[[...sign-in]]/page.tsx` — Componente `<SignIn />` de Clerk
- [x] `app/(auth)/sign-up/[[...sign-up]]/page.tsx` — Componente `<SignUp />` de Clerk
- [x] **Middleware Clerk** (`middleware.ts`) → proteger rutas `/dashboard/*`
- [x] **Onboarding:** Tras primer sign-up, página para crear la empresa y vincularla con `clerk_user_id`
- [x] Hook `useApi` con `useAuth()` de Clerk para adjuntar token automáticamente

### 4B — Dashboard (`app/(dashboard)/page.tsx`)

- [x] Resumen: conversaciones activas, mensajes del día, estado bot
- [x] Card estado WhatsApp (🟢/🔴/🟡)

### 4C — Conectar WhatsApp (`app/(dashboard)/connect/page.tsx`)

- [x] QR + polling 3s + animación éxito + botón desconectar

### 4D — Entrenar IA (`app/(dashboard)/train/page.tsx`)

- [x] Prompt del Sistema + Documento de Conocimiento (**contador chars, máx 8000**) + toggle bot (Convertido al Cerebro Vectorial RAG Pro-Max)

### 4E — Conversaciones (`app/(dashboard)/conversations/`) ⬅️ REALTIME

- [ ] Lista con filtros + ruta dinámica `[id]/page.tsx` (Pendiente Fase 7)
- [ ] **Supabase Realtime:** suscripción a `mensajes` → mensajes aparecen sin refresh
- [ ] Diferenciar cliente vs bot + Pausar/Reactivar bot

### 4F — Clientes (`app/(dashboard)/customers/page.tsx`)

- [ ] Tabla de clientes + click → ver conversaciones

### Consideraciones

- **Clerk + Next.js** = auth sin código propio. Login, registro, recuperación de password, MFA — todo incluido.
- **Supabase Realtime** funciona con `anon` key + filtro por `empresa_id` en el canal.
- **shadcn/ui + Tailwind** — Paleta: #1a1a2e + #25D366 + blanco

---

## FASE 5: Testing + Hardening (Días 18-20)

- [ ] E2E: registro Clerk → onboarding → QR → mensaje → IA responde → realtime en dashboard
- [ ] Seguridad: JWT Clerk válido en todas las rutas, RLS, CORS, no secrets expuestos
- [ ] Baileys: restauración sesiones, reconexión, RAM con múltiples sesiones
- [ ] Worker: fallback IA, DLQ, uso_mensual correcto

---

## FASE 6: Deploy (Días 21-22)

- [ ] Railway: backend (instancia única DT-2) + worker + Redis (AOF persistencia)
- [ ] Vercel: Next.js + env vars (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL/ANON_KEY`)
- [ ] Clerk: configurar dominio de producción en Clerk Dashboard
- [ ] Dominio + HTTPS + monitoreo + smoke test

---

## FASE 7: Primer Cliente + Iteración (Día 23+)

- [ ] Onboarding real + landing page
- [ ] Lógica de bloqueo por plan (tablas ya existen)
- [ ] Pagos (Stripe/MercadoPago)
- [ ] RAG pgvector (DT-3), migración Cloud API (DT-1)

---

## Progreso

| Fase | Descripción | Días | Estado |
|------|------------|------|--------|
| 0 | Scaffolding Monorepo | 1 | 🟩 |
| 1 | Schema Drizzle + DB Multitenant | 2-4 | 🟩 |
| 2 | Backend + Baileys + Redis (⚠️ +3 buffer) | 5-10 | 🟩 |
| 3 | Worker IA (Groq/OpenRouter + pub/sub) | 11-13 | 🟩 |
| 4 | Frontend Next.js + Clerk + Realtime | 14-17 | 🟩 |
| 5 | Testing + Hardening | 18-20 | ⬜ |
| 6 | Deploy | 21-22 | ⬜ |
| 7 | Primer Cliente + Iteración | 23+ | ⬜ |

> [!NOTE]
> **~25 días** con buffer de Baileys. Jornadas completas. A medio tiempo ×1.5.
