FROM node:24 AS build
WORKDIR /app
COPY package*.json .
RUN npm ci
COPY ./prisma ./prisma
COPY prisma7.config.ts .
RUN npx prisma generate
COPY . .
RUN npm run build
RUN npm prune --omit=dev
ENV PORT=501
USER node
EXPOSE 501
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
