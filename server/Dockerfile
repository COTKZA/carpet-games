# syntax=docker/dockerfile:1

FROM oven/bun:1.4.5-slim AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:1.4.5-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json bun.lock tsconfig.json tsconfig.build.json nest-cli.json prisma7.config.ts ./
COPY prisma ./prisma
# Dummy URL for build-time Prisma Client generation only
RUN DATABASE_URL="mysql://placeholder:placeholder@localhost:3306/placeholder" \
    bunx prisma generate --config prisma7.config.ts
COPY src ./src
RUN bun run build

FROM oven/bun:1.4.5-slim AS prod-deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

FROM oven/bun:1.4.5-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --chown=bun:bun --from=prod-deps /app/node_modules ./node_modules
COPY --chown=bun:bun --from=builder /app/package.json ./package.json
COPY --chown=bun:bun --from=builder /app/dist ./dist
COPY --chown=bun:bun --from=builder /app/prisma ./prisma
COPY --chown=bun:bun --from=builder /app/prisma7.config.ts ./prisma7.config.ts

RUN mkdir -p /app/uploads/votes /app/uploads/quizzes && chown -R bun:bun /app/uploads

USER bun

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD bun -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["bun", "run", "dist/src/main.js"]
