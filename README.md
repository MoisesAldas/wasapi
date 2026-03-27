# Vendedor IA SaaS

SaaS de Vendedor IA para WhatsApp usando Baileys.

## Stack

- **Backend:** Node.js + Express + TypeScript
- **Frontend:** Next.js + Clerk (Auth)
- **Database:** Supabase PostgreSQL + Drizzle ORM
- **Redis:** Sesiones + BullMQ
- **IA:** Groq / OpenRouter

## Estructura

```
botwapi/
├── apps/
│   ├── backend/      # API Express + Baileys
│   ├── worker/       # Worker IA + BullMQ
│   └── frontend/     # Next.js + Clerk
├── packages/
│   ├── types/        # Tipos compartidos
│   ├── database/     # Drizzle schema
│   ├── ai/           # Clientes IA
│   └── utils/        # Logger + helpers
└── infrastructure/
    └── docker/       # Dockerfiles
```

## Desarrollo

### Requisitos

- Node.js 20+
- pnpm 9+
- Docker (opcional, para Redis/Postgres local)

### Instalación

```bash
pnpm install
```

### Variables de entorno

```bash
cp .env.example .env
# Editar .env con tus credenciales
```

### Correr en desarrollo

```bash
# Todos los servicios
pnpm dev

# Solo backend
pnpm --filter @vendedor/backend dev

# Solo worker
pnpm --filter @vendedor/worker dev

# Solo frontend
pnpm --filter @vendedor/frontend dev
```

### Typecheck

```bash
pnpm typecheck
```

## Roadmap

Ver [roadmap.md](./.docs/roadmap.md)

## Deuda Técnica

- **DT-1:** Baileys (migrar a Cloud API)
- **DT-2:** Backend single-instance
- **DT-3:** Documento conocimiento TEXT plano (migrar a RAG)
