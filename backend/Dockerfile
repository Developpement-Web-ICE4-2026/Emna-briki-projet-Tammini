FROM node:lts-alpine AS build

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY tsconfig.json tsconfig.seed.json ./
COPY src ./src
COPY prisma ./prisma
COPY docker-entrypoint.sh ./docker-entrypoint.sh
RUN npx prisma generate
RUN npm run build
RUN npx tsc --project tsconfig.seed.json

FROM node:lts-alpine AS runtime

WORKDIR /app

RUN apk add --no-cache openssl

COPY --from=build /app/package*.json ./
RUN npm ci --omit=dev

COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/dist-seed ./dist-seed
COPY --from=build --chown=node:node /app/prisma ./prisma
COPY --from=build /app/docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

USER node

EXPOSE 5000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
