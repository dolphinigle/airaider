# The AI server. Built from v6/ (see compose.yaml). At home and later it is the same image; only its settings differ.
FROM node:24.22.3-slim
ENV NODE_ENV=production
WORKDIR /misfits
COPY package.json package-lock.json ./
COPY packages/contracts/package.json packages/contracts/
COPY packages/generation/package.json packages/generation/
COPY services/ai/package.json services/ai/
RUN npm ci --omit=dev --no-audit --no-fund
COPY packages/contracts/ts packages/contracts/ts
COPY packages/contracts/schemas packages/contracts/schemas
COPY packages/generation/src packages/generation/src
COPY packages/generation/texts packages/generation/texts
COPY services/ai/src services/ai/src
COPY services/ai/migrations services/ai/migrations
WORKDIR /misfits/services/ai
USER node
# Node itself, not npm: so that it hears when it is to stop, and finishes what it has begun.
CMD ["node", "src/main.ts"]
