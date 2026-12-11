# Imagen de producción con el output "standalone" de Next (solo lo necesario para correr).

FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml* ./
RUN if [ -f pnpm-lock.yaml ]; then pnpm install --frozen-lockfile; else pnpm install; fi

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Las páginas ISR se prerenderizan durante el build: con "mock" la imagen nace con
# datos de ejemplo hasta la primera revalidación. Para hornear datos reales:
#   docker build --build-arg DATA_SOURCE=http --build-arg API_URL=https://api.ejemplo.com .
ARG DATA_SOURCE=mock
ARG API_URL
ARG CATALOG_API_URL
ENV NEXT_TELEMETRY_DISABLED=1 DATA_SOURCE=$DATA_SOURCE API_URL=$API_URL CATALOG_API_URL=$CATALOG_API_URL
RUN pnpm build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
COPY --from=builder --chown=app:app /app/public ./public
USER app
EXPOSE 3000
CMD ["node", "server.js"]
