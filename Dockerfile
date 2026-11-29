# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.4.1 --activate
WORKDIR /app

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --registry=https://registry.npmjs.org/
COPY . .
RUN pnpm build

FROM base AS production-dependencies
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile --registry=https://registry.npmjs.org/

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app
COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/dist ./dist
# Build the local Compose connection URL at runtime, not in an image layer.
# Encode every credential component, including literal percent signs.
RUN <<'BUILD_SCRIPT'
cat > /usr/local/bin/docker-entrypoint.sh <<'ENTRYPOINT_SCRIPT'
#!/bin/sh
set -eu
if [ -z "${DATABASE_URL:-}" ] && [ -n "${MYSQL_USER:-}" ] && [ -n "${MYSQL_PASSWORD:-}" ]; then
  DATABASE_URL="$(node --input-type=module -e 'const e = process.env; const enc = encodeURIComponent; process.stdout.write(`mysql://${enc(e.MYSQL_USER)}:${enc(e.MYSQL_PASSWORD)}@db:3306/${enc(e.MYSQL_DATABASE || "jrworks")}`);')"
  export DATABASE_URL
fi
exec "$@"
ENTRYPOINT_SCRIPT
chmod 755 /usr/local/bin/docker-entrypoint.sh
BUILD_SCRIPT
USER node
EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
# Application only: no automatic migrations, schedules, or outbound email jobs.
CMD ["node", "dist/index.js"]
