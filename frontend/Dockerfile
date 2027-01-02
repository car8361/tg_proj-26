FROM node:24-alpine AS build

WORKDIR /app

COPY http-server/src/shared ./http-server/src/shared
COPY http-server/prisma /app/http-server/prisma
COPY http-server/prisma7.config.ts /app/http-server/prisma7.config.ts

WORKDIR /app/http-server

RUN npm init -y
RUN npm i -D dotenv prisma@7 typescript @types/node
RUN DATABASE_URL="postgresql://u:p@db:5432/d" npx --yes prisma@7 generate
RUN npm i zod

WORKDIR /app/frontend

COPY frontend/package.json ./

COPY frontend/package*.json ./

RUN npm ci

COPY frontend/ ./

RUN npm run build

RUN npm prune --omit=dev

FROM nginx:alpine

COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html