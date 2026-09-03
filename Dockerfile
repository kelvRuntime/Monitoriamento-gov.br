FROM mcr.microsoft.com/playwright:v1.62.1-noble

WORKDIR /app

ENV PORT=3000 \
    HOST=0.0.0.0 \
    PLAYWRIGHT_HEADLESS=true

RUN corepack enable && corepack prepare pnpm@11.25.0 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod=false

COPY . .
RUN pnpm build

ENV NODE_ENV=production

EXPOSE 3000

CMD ["pnpm", "start"]