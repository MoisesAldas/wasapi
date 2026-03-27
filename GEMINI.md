# GEMINI.md - Vendedor IA SaaS

## Project Overview
**Vendedor IA SaaS** is an AI-powered salesperson platform for WhatsApp. It allows businesses (tenants) to connect their WhatsApp numbers via Baileys (WhatsApp Web reverse engineering) and use AI (Groq/OpenRouter) to automate customer interactions.

### Architecture
The project follows a monorepo structure using `pnpm`:

- **`apps/backend`**: Express API that manages WhatsApp sessions (Baileys), handles message reception, and manages REST endpoints for the dashboard.
- **`apps/worker`**: Standalone Node.js service that processes AI requests from BullMQ and publishes responses to Redis Pub/Sub.
- **`apps/frontend`**: Next.js (App Router) application for the merchant dashboard, featuring Clerk for authentication and Supabase Realtime for live chat updates.
- **`packages/database`**: Drizzle ORM schemas and Supabase PostgreSQL client.
- **`packages/ai`**: Clients for Groq and OpenRouter, along with a prompt engine.
- **`packages/types` & `packages/utils`**: Shared TypeScript interfaces and utility functions (logger, etc.).

### Tech Stack
- **Runtime:** Node.js (>=20)
- **Language:** TypeScript
- **Frameworks:** Express (Backend), Next.js (Frontend)
- **Database:** Supabase (PostgreSQL) + Drizzle ORM
- **Cache/Queue:** Redis + BullMQ
- **WhatsApp:** Baileys (7.0.0-rc.9)
- **Auth:** Clerk
- **AI:** Groq / OpenRouter

---

## Building and Running

### Development Commands
Run these from the root directory:

- **Start all services:** `pnpm dev`
- **Build all:** `pnpm build`
- **Type-check all:** `pnpm typecheck`
- **Lint all:** `pnpm lint`

### Filtering (Run specific app)
- **Backend:** `pnpm --filter @vendedor/backend dev`
- **Worker:** `pnpm --filter @vendedor/worker dev`
- **Frontend:** `pnpm --filter @vendedor/frontend dev`

### Database Management
(Managed in `packages/database`)
- **Generate migrations:** `pnpm drizzle-kit generate`
- **Push schema to DB:** `pnpm drizzle-kit push`
- **Seed database:** `pnpm db:seed` (from `apps/backend`)

---

## Development Conventions

### Multitenancy
- All tables in the database are filtered by `empresa_id` (UUID).
- The backend extracts the user's `clerk_user_id` from the JWT (via Clerk) and maps it to an `empresa_id`.
- **Row Level Security (RLS)** in Supabase must be respected.

### Message Flow
1. **Reception:** `apps/backend` receives a message via Baileys.
2. **Enqueuing:** Message is saved to DB and added to BullMQ (`incoming-messages`).
3. **Processing:** `apps/worker` picks up the job, fetches company config, calls AI (Groq/OpenRouter), and saves the response.
4. **Publishing:** Worker publishes the response to a Redis Pub/Sub channel (`outgoing-messages`).
5. **Sending:** Backend listens to the channel and sends the message via Baileys.

### AI Context
- System prompts and "Knowledge Documents" (currently flat text, migration to RAG planned) are stored in `configuracion_bot`.
- Max context is ~8000 characters.

---

## Key Files & Directories
- `apps/backend/server.ts`: Entry point for the API.
- `apps/backend/src/bot/baileys.ts`: WhatsApp connection logic.
- `apps/worker/worker.ts`: BullMQ worker entry point.
- `packages/database/src/schema/`: Drizzle schema definitions.
- `.docs/roadmap.md`: Current progress and future plans.

## Documented Technical Debt (DT)
- **DT-1:** Baileys (Reverse Engineering) is prone to bans. Migration to WhatsApp Cloud API is planned.
- **DT-2:** Backend is currently single-instance due to in-memory session management.
- **DT-3:** Knowledge documents are currently plain text; migration to RAG (pgvector) is a priority.
