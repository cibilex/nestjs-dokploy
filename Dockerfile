# Stage 1: Build
FROM node:20.12.2-alpine AS builder
WORKDIR /app
COPY . .
RUN npm install --legacy-peer-deps
RUN npm run build

# Stage 2: Prod
FROM node:20.12.2-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --only=production --legacy-peer-deps
COPY --from=builder /app/dist ./dist
# Generated SQL migrations are needed so the app can migrate on startup.
COPY --from=builder /app/drizzle ./drizzle
EXPOSE 5050
CMD ["npm","run","start:prod"]
