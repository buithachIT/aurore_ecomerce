FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* are inlined at build time
ARG NEXT_PUBLIC_ENABLE_MOCK=0
ARG NEXT_PUBLIC_CLIENT_URI
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_WP_HOSTNAME

ENV NEXT_PUBLIC_ENABLE_MOCK=$NEXT_PUBLIC_ENABLE_MOCK
ENV NEXT_PUBLIC_CLIENT_URI=$NEXT_PUBLIC_CLIENT_URI
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL
ENV NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_WP_HOSTNAME=$NEXT_PUBLIC_WP_HOSTNAME
# Placeholders so Next can collect page data at build time without real secrets
ENV STRIPE_SECRET_KEY=sk_test_build_placeholder
ENV STRIPE_WEBHOOK_SECRET=whsec_build_placeholder
ENV NODE_OPTIONS=--max-old-space-size=2048

RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
