FROM node:24-alpine AS build

WORKDIR /app

COPY http-server/ /app/http-server/

WORKDIR /app/http-server

RUN npm ci --ignore-scripts

WORKDIR /app/frontend

COPY frontend/package.json ./

COPY frontend/package*.json ./

RUN npm ci

COPY frontend/ ./

RUN npm run build

FROM nginx:alpine

COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html