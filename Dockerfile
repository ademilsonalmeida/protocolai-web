FROM node:26.15.0-trixie-slim AS base
WORKDIR /app
RUN npm install --global pnpm@10.33.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

FROM base AS production-dependencies
RUN pnpm install --frozen-lockfile --prod

FROM base AS build
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:26.15.0-trixie-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json ./
COPY --from=production-dependencies /app/node_modules node_modules
COPY --from=build /app/build build

USER node
EXPOSE 3000
# Sem gerenciador de pacotes no meio, o Node recebe os sinais de encerramento.
CMD ["node", "node_modules/@react-router/serve/bin.cjs", "build/server/index.js"]
