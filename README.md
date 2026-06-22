# nestjs-dokploy

A minimal **NestJS + Drizzle ORM + PostgreSQL** backend, built to exercise the
[Dokploy](https://dokploy.com) deploy pipeline. It exposes a small `User`
resource (create / list / update) so there's a real DB-backed service to deploy.

## Stack

- **NestJS 11** (TypeScript, strict mode)
- **Drizzle ORM** + `drizzle-kit` (PostgreSQL via `node-postgres`)
- **Biome** for linting/formatting (no ESLint/Prettier)
- **PostgreSQL** via the Bitnami image in `docker-compose.yml`
- Two-stage **Dockerfile** (npm), app listens on **port 5050**

## API

| Method | Path          | Description           |
| ------ | ------------- | --------------------- |
| GET    | `/`           | Service info          |
| GET    | `/health`     | Health check          |
| POST   | `/users`      | Create a user         |
| GET    | `/users`      | List users            |
| GET    | `/users/:id`  | Get one user (by uuid)|
| PATCH  | `/users/:id`  | Update a user         |

`User` shape: `{ id, name, email, createdAt, updatedAt }`.

## Run with Docker (matches the deploy)

```bash
docker compose up --build
```

This starts Bitnami Postgres and the app. On startup the app applies pending
Drizzle migrations from `./drizzle`, then listens on http://localhost:5050.

Smoke test:

```bash
curl localhost:5050/health
curl -X POST localhost:5050/users \
  -H 'content-type: application/json' \
  -d '{"name":"Ada","email":"ada@example.com"}'
curl localhost:5050/users
```

## Local development

```bash
npm install --legacy-peer-deps
# Start just the database:
docker compose up -d postgres
# Point the app at it (see .env.example) and run in watch mode:
cp .env.example .env
npm run start:dev
```

## Database migrations (Drizzle)

```bash
# After editing src/db/schema.ts, generate a new SQL migration:
npm run db:generate
# Apply migrations locally (the container does this automatically on startup):
npm run db:migrate
```

Generated migrations live in `./drizzle/` and are committed so deploys can apply
them without `drizzle-kit` present in the production image.

## Lint / format

```bash
npm run lint        # check
npm run lint:fix    # check + safe fixes
npm run format      # format only
```

## Deploying on Dokploy

Create a **Compose** application pointing at this repo. Dokploy builds the image
from `Dockerfile` and runs `docker-compose.yml`. Override the
`POSTGRESQL_USERNAME` / `POSTGRESQL_PASSWORD` / `POSTGRESQL_DATABASE` env vars in
the Dokploy UI; the compose file reads them via `${VAR:-default}` interpolation.

> Note: Bitnami has been migrating its `docker.io/bitnami/*` tags. If
> `bitnami/postgresql:16` fails to pull, switch the image to
> `bitnamilegacy/postgresql:16` (or pin a digest).
