# VYBE

VYBE is a responsive academic productivity web application for college students. It is built as a modular monolith with a feature-oriented React + Vite client and an Express + PostgreSQL API (using `pg`, `node-pg-migrate`, `Zod`, `bcrypt`, and JWT HttpOnly cookies — no ORM).

## Technology

- **Client:** React, Vite, JavaScript ES modules, Tailwind CSS, React Router, Axios, Lucide React
- **Server:** Node.js, Express, PostgreSQL (`pg`), node-pg-migrate, Zod, bcrypt, jsonwebtoken
- **Tooling:** npm workspaces, Nodemon, Concurrently, ESLint, Node Test Runner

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
| `JWT_SECRET` | Random secret of at least 32 characters for signing session JWTs |
| `JWT_EXPIRES_IN` | JWT lifetime (e.g., `1d`) |
| `CLIENT_URL` | Allowed browser origin for CORS and CSRF origin checks |

`VITE_API_URL` is optional and may be set in `client/.env`; it defaults to `/api` (proxied to `http://localhost:3000` in Vite dev mode). Never put backend secrets in client environment files.

## Database setup & migrations

Create a PostgreSQL database and set `DATABASE_URL` in `server/.env`. Migrations are JavaScript ES modules using raw SQL through `node-pg-migrate` and live in `server/migrations/`.

```sh
npm run db:create                          # Create the database specified in server/.env (DATABASE_URL)
npm run db:migration:create -- <name>      # Create a new migration file
npm run db:status
npm run db:up
npm run db:down
```

`db:down` rolls back one migration. For production, set `NODE_ENV=production` and provide the deployment `DATABASE_URL`, then run `npm run db:up:production` or `npm run db:down:production`.

## Development, Build & Tests

```sh
npm run dev          # Start client (5173) and server (3000) together
npm run dev:client   # Start Vite client only
npm run dev:server   # Start Express API only
npm run lint         # Run ESLint across both workspaces
npm run build        # Typecheck/build client and syntax-check server
npm test             # Run server unit tests (and DB integration tests when TEST_DATABASE_URL is set)
```

To run database-backed integration tests against a disposable PostgreSQL database:

```sh
TEST_DATABASE_URL=postgresql://user:pass@localhost:5432/studymate_test npm test
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md), [docs/API.md](./docs/API.md), [docs/DESIGN_RULES.md](./docs/DESIGN_RULES.md), and [SKILLS.md](./SKILLS.md) for project conventions.
