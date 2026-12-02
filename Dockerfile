# Stage 0: Shared base environment
FROM node:22-alpine AS base

WORKDIR /app

# Apply Alpine security updates once
RUN apk update && apk upgrade --no-cache \
    && rm -rf /var/cache/apk/*


# Stage 1: Dependencies
FROM base AS deps

RUN npm install -g pnpm@12.18.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile


# Stage 2: Application builder
FROM base AS builder

RUN npm install -g pnpm@12.18.0

COPY --from=deps /app/node_modules ./node_modules

COPY . .

ENV MONGODB_URI=mongodb://127.0.0.1:27017/stageflow_lite
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm build


# Stage 3: Production runtime
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Remove unnecessary package-manager tooling
RUN rm -rf /usr/local/lib/node_modules/npm \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx

# Create non-root user
RUN addgroup -S nodejs -g 1001 \
    && adduser -S nextjs -u 1001 -G nodejs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
