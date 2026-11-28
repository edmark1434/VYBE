# StudyMate development instructions

## Project overview

StudyMate is a responsive academic productivity web application for college students. Its intended feature areas are authentication, dashboard, subjects, schedules, assignments, examinations, and grades. This repository currently provides architecture and runtime foundations only; do not treat unimplemented areas as working product features.

## Architecture rules

- Use the existing npm workspaces: `client` and `server`.
- Keep the client feature-oriented and the server a modular monolith.
- Preserve the separation `Routes -> Middleware -> Controllers -> Services -> Repositories -> PostgreSQL`.
- Keep route definitions free of business logic; keep services independent of Express.
- Keep database access in repositories and use the single shared `pg` pool.
- Keep secrets and server configuration out of the Vite client.

## Folder responsibilities

- `client/src/app/`: application composition and routes.
- `client/src/components/ui/` and `components/layout/`: reusable cross-feature UI.
- `client/src/features/<feature>/`: feature-owned client code.
- `client/src/services/api/`: shared HTTP transport.
- `client/src/hooks/`, `utils/`, `constants/`, `styles/`: shared client code.
- `server/src/config/`: validated environment and infrastructure clients.
- `server/src/common/`: shared errors, helpers, and constants.
- `server/src/middleware/`: reusable request and response middleware.
- `server/src/modules/<feature>/`: routes, controllers, services, repositories, and validation for server features.
- `server/src/routes/`: API composition.
- `server/migrations/`: SQL-backed, version-controlled schema changes.
- `server/seeds/`: explicit seed data only.
- `docs/`: design and engineering documentation.

## Naming conventions

- Use JavaScript ES modules.
- Use `camelCase` for variables/functions, `PascalCase` for React components/classes, and `UPPER_SNAKE_CASE` for constants.
- Use clear feature names and consistent suffixes such as `.routes.js`, `.controller.js`, `.service.js`, `.repository.js`, and `.validation.js`.
- Prefer descriptive names over abbreviations.

## OOP and reusability

- Use classes only when encapsulated state or lifecycle provides real value.
- Do not force simple operations into classes or add inheritance without a clear need.
- Prefer functional React components and small composable functions.
- Extract shared behavior only when at least two real call sites need it.
- Reuse the shared API client, database pool, validation middleware, and centralized error handling.

## Frontend rules

- Preserve the existing Vite React, Babel React Compiler, and devtools configuration when changing client tooling.
- Use Tailwind CSS for styling; keep layouts responsive, accessible, and keyboard operable.
- Keep `client/src/styles/index.css` as the import entry point. Put tokens in `tokens.css`, global styles in `base.css`, shared primitives in `components.css`, and feature rules in `styles/features/<feature>.css`.
- Keep backend-only variables out of client code and client environment files. Only `VITE_` variables are available to browser code.
- Use the shared Axios client; do not create ad hoc clients per feature.
- Do not add Redux unless a demonstrated state-management requirement justifies it.

## Backend rules

- Use Express, async/await, Zod validation, and parameterized SQL via `pg`.
- Services must not import Express request/response types or objects.
- Repositories must not contain HTTP behavior and must use the shared pool.
- Return consistent JSON envelopes and use centralized error middleware.
- Never log passwords, tokens, connection strings, or other secrets.
- Authentication functionality is not implemented yet; protect future auth code with secure password hashing and appropriately scoped JWT validation.

## Database migration rules

- Use node-pg-migrate and PostgreSQL only; do not add Prisma, Sequelize, TypeORM, Drizzle, or another ORM.
- Write schema changes as raw SQL in migration `up` functions and write a deliberate rollback in `down`.
- Review generated migrations before running them; keep each migration focused and reversible where safe.
- Do not edit or recreate the migration tracking table manually.
- Use environment-provided `DATABASE_URL` for both development and deployment. Never commit local environment files or credentials.

## API conventions

- Mount API routes under `/api`; use resource-oriented paths and appropriate HTTP methods/status codes.
- Validate all external input before business logic.
- Use `{ "data": ... }` for success and `{ "error": { "code": ..., "message": ..., "details": ... } }` for errors.
- Do not expose stack traces, SQL, secrets, or internal exception details.

## Security requirements

- Validate environment variables at startup and fail explicitly on invalid configuration.
- Use parameterized queries, least-privilege database credentials, secure password hashing, and secret-managed JWT keys.
- Apply security headers and a restricted CORS origin.
- Do not expose backend environment variables through Vite or commit `.env` files.
- Add authorization checks when implementing protected features; UI hiding alone is not access control.

## AI coding workflow

1. Inspect relevant source, configuration, and tests before editing.
2. Keep changes scoped to the requested feature and preserve established setup.
3. Follow the layer boundaries and naming conventions above.
4. Add focused tests for behavior introduced or fixed.
5. Run the smallest relevant lint, test, or build checks and report exact outcomes.
6. Update directly related documentation when behavior or architecture changes.
7. Do not claim a command or feature was verified unless it was run.

## Scope restrictions

- Do not build all CRUD operations, dashboard behavior, or authentication unless explicitly requested.
- Do not add database tables without a concrete feature and reviewed migration.
- Do not add microservices, Redux, an ORM, or unnecessary abstraction layers.
- Do not replace existing Vite plugins/configuration without a demonstrated need.
- Scaffolding and examples must not be presented as complete product features.
