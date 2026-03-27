# ===========================================
# Worker Dockerfile
# ===========================================

FROM node:20-alpine

WORKDIR /app

# Instalar pnpm
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# Copiar package.json y pnpm-workspace.yaml
COPY package.json pnpm-workspace.yaml ./
COPY apps/worker/package.json ./apps/worker/
COPY packages/types/package.json ./packages/types/
COPY packages/database/package.json ./packages/database/
COPY packages/ai/package.json ./packages/ai/
COPY packages/utils/package.json ./packages/utils/

# Instalar dependencias
RUN pnpm install --frozen-lockfile

# Copiar código fuente
COPY apps/worker ./apps/worker
COPY packages ./packages

# Comando por defecto
CMD ["pnpm", "--filter", "@vendedor/worker", "start"]
