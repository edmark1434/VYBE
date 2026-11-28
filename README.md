# StudyMate

StudyMate is a responsive academic productivity application foundation for college students. The repository is a modular monolith with a feature-oriented React client and an Express API backed by PostgreSQL. Application features and business data models are intentionally not implemented yet.

## Technology

- **Client:** React, Vite, JavaScript ES modules, Tailwind CSS, React Router, Axios, Lucide React
- **Server:** Node.js, Express, PostgreSQL (`pg`), node-pg-migrate, Zod, bcrypt, jsonwebtoken
- **Tooling:** npm workspaces, Nodemon, Concurrently, ESLint

## Requirements

- Node.js 20.19+ (or 22.12+) and npm 10+
- PostgreSQL 14+

## Install

```sh
npm install
```

## Environment

Copy `server/.env.example` to `server/.env` and set values for your local environment. The root `.env.example` is a reference for the same server-side variables; Vite is rooted at `client/` and only exposes variables prefixed with `VITE_`.

Required server variables:

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `development`, `test`, or `production` |
| `PORT` | Express listening port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret of at least 32 characters reserved for future auth integration |
| `JWT_EXPIRES_IN` | JWT lifetime setting reserved for future auth integration |
| `CLIENT_URL` | Allowed browser origin for CORS |

`VITE_API_URL` is optional and may be set in `client/.env`; it defaults to `/api`. Never put backend secrets in client environment files.

## Database setup

Create a PostgreSQL database and set `DATABASE_URL` in `server/.env`. Migrations are JavaScript ES modules using raw SQL through node-pg-migrate and live in `server/migrations/`.

```sh
npm run db:create -- initial_schema
npm run db:status
npm run db:up
npm run db:down
```

`db:down` rolls back one migration. Production migration commands use the same scripts against the production `DATABASE_URL` supplied by the deployment environment; do not rely on a checked-in or developer `.env` file in production. Review migrations before applying or rolling them back.

The installed stable node-pg-migrate CLI does not provide a `status` action, so `db:status` is a small read-only helper that compares migration files with the default migration history table. It requires a working `DATABASE_URL`.

## Development

```sh

For production, set `NODE_ENV=production` and provide the deployment `DATABASE_URL`, then run `npm run db:up:production` or `npm run db:down:production`.sh
npm run dev
npm run dev:client
npm run dev:server
npm run build
npm run lint
```

The client runs on Vite's default development port (`5173`); the API defaults to `http://localhost:3000/api`. The API health check is `GET /api/health`.

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md), [docs/API.md](./docs/API.md), [docs/DESIGN_RULES.md](./docs/DESIGN_RULES.md), and [SKILLS.md](./SKILLS.md) for project conventions.
