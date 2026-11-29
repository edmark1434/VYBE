# Architecture

StudyMate (VYBE) is a modular monolith composed of a React + Vite client workspace (`client/`) and an Express + PostgreSQL API workspace (`server/`). The client communicates with the API over HTTP using a shared Axios instance with HttpOnly cookie authentication; the server owns all secrets, validation, business logic, and SQL access.

## Folder responsibilities

- `client/src/app/`: application composition, `AuthProvider`, `SettingsProvider`, `FocusProvider`, `ProtectedRoute`, and route definitions.
- `client/src/components/`: reusable UI and layout components (`WorkspaceSidebar`, `AuthLayout`, etc.).
- `client/src/features/`: feature-owned pages and modals (`auth`, `dashboard`, `focus`, `subjects`, `schedule`, `assignments`, `examinations`, `grades`, `settings`).
- `client/src/services/api/`: shared Axios client (`withCredentials: true`) and error extraction helper.
- `server/src/config/`: Zod-validated environment configuration (`env.js`) and singleton PostgreSQL pool (`database.js`).
- `server/src/common/`: `AppError` helpers, shared Zod validation primitives, and transaction runner.
- `server/src/middleware/`: Zod request validation, JWT cookie authentication, CSRF origin check, and centralized error handling.
- `server/src/modules/`: feature modules (`auth`, `subjects`, `schedules`, `assignments`, `examinations`, `focus`, `grades`) split into `.validation.js`, `.repository.js`, `.service.js`, `.controller.js`, and `.routes.js`.
- `server/src/routes/`: central composition root (`createApiRouter`).
- `server/migrations/`: additive, reversible raw-SQL migrations managed by `node-pg-migrate`.
- `server/tests/`: Node test runner unit and PostgreSQL integration suites.

## Backend request flow

```text
Routes -> Middleware -> Controllers -> Services -> Repositories -> Shared PostgreSQL Pool
```

- **Routes** declare endpoints and attach validation/auth middleware only.
- **Controllers** read `req.validated` / `req.user`, invoke services, and format JSON responses or cookies.
- **Services** enforce business rules (password hashing, completion timestamps, exam phase classification, grade weighting, transaction boundaries) with zero Express dependencies.
- **Repositories** execute parameterized SQL queries against the shared `pg.Pool` (or a transaction `PoolClient`) and scope every query to the authenticated user.

## Database and migrations

PostgreSQL is accessed directly via `pg` without an ORM. Schema changes live in `server/migrations/` as ES modules with raw SQL in `up` and `down`, managed by `node-pg-migrate` (`server/.migrationrc.json`).

Commands (run against your configured development/test `DATABASE_URL`):

```sh
npm run db:create
npm run db:migration:create -- <migration_name>
npm run db:status
npm run db:up
npm run db:down
```

Ownership is enforced at both the service/repository layer and the database layer: `subjects` and `assignments` expose `UNIQUE (id, user_id)` constraints referenced by composite foreign keys on `assignments`, `examinations`, and `study_sessions`.

## Required JavaScript Concepts in This Codebase

1. **Arrays:** Used for PostgreSQL `result.rows` collections, multi-meeting `subject_schedules`, filtered/sorted assignments and examinations, focus history lists, and grade calculations (`Array.prototype.map`, `.filter`, `.reduce`, `.sort`), with explicit empty-array handling in both server calculations (`server/src/modules/grades/grades.service.js`) and client empty states.
2. **Objects:** Used for domain records, validated request payloads (`req.validated.body`), configuration (`server/src/config/env.js`), column-to-property maps in repositories, and dependency injection containers passed to factories.
3. **Functions:** Focused, single-purpose functions handle validation helpers (`server/src/common/utils/validation.js`), pure domain calculations (`calculateAssessmentPercentage`, `calculateSubjectGrade`, `classifyExaminationPhase`, `normalizeEmail`), and Express route handlers.
4. **Factory pattern:** Every repository, service, controller, router, middleware, and transaction runner is built via a dependency-injected factory (`createAuthRepository`, `createSubjectsService`, `createGradesController`, `createAuthenticate`, `createTransactionRunner`, `createApiRouter`, `createApp`), composed once at startup in `server/src/routes/index.js` and easily unit-tested with mock dependencies in `server/tests/unit.test.js`.
5. **JavaScript basics / variables:** Written in JavaScript ES modules (`"type": "module"`) using descriptive `camelCase` identifiers, `const` by default, `let` only when reassignment is required (e.g., `isShuttingDown` in `server/src/server.js`, `subjectId` fallback in `server/src/modules/focus/focus.service.js`), and never `var`.
6. **Singleton pattern:** The shared `pg.Pool` instance is created once in `server/src/config/database.js` and imported across the application, with graceful shutdown via `closePool()` in `server/src/server.js`. No repository or route creates its own pool.
