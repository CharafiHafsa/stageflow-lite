
# Stage 1: Install dependencies
FROM node:22-alpine AS deps

WORKDIR /app

# Install the exact pnpm version defined by the project
RUN npm install -g pnpm@12.18.0

# Copy dependency manifests first
COPY package.json pnpm-lock.yaml ./

# Install dependencies using the lockfile
RUN pnpm install --frozen-lockfile

# Stage 2: Build the application
FROM node:22-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm@12.18.0

# Copy installed dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy application source code
COPY . .

# Build-time placeholder: the real URI is supplied at runtime
ENV MONGODB_URI=mongodb://127.0.0.1:27017/stageflow_lite

# Disable Next.js telemetry during the build
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm build


# Stage 3: Production runtime
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Create a non-root user for security
RUN addgroup -S nodejs -g 1001 \
    && adduser -S nextjs -u 1001 -G nodejs

# Copy the standalone production server
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

# Copy static assets
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy public assets
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Run as an unprivileged user
USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
