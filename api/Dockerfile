# 1) Build : compile le TypeScript dans build/
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN node ace build

# 2) Image finale : seulement le JavaScript compilé + les dépendances de production
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/build ./
RUN npm ci --omit=dev
EXPOSE 3333
# Au démarrage : crée/actualise les tables, charge les comptes de test, lance le serveur
CMD ["sh", "-c", "node ace migration:run --force --no-schema-generate && node ace db:seed && node bin/server.js"]
