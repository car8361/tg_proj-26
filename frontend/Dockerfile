FROM node:24-alpine AS build

WORKDIR /app

COPY http-server/src/shared ./http-server/src/shared
COPY http-server/src/generated/prisma /app/http-server/src/generated/prisma

WORKDIR /app/http-server

RUN npm init -y
RUN npm i -D typescript @types/node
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