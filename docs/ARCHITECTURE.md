# Architecture

StudyMate is a modular monolith deployed as a React client and a single Express API. The client communicates with the API over HTTP; the server owns all secrets and database access.

## Folder responsibilities

- `client/src/app/`: application entry composition and route definitions.
- `client/src/components/`: reusable UI and layout components shared by features.
- `client/src/features/`: feature-owned pages, components, hooks, and API operations, including the dashboard, focus timer, subjects, schedule, assignments, examinations, grades, and settings.
- `client/src/services/api/`: shared Axios client and transport configuration.
- `client/src/hooks/`, `utils/`, `constants/`, and `styles/`: client-wide reusable code and styles.
- `client/src/styles/`: `index.css` imports design tokens, global styles, shared components, and per-feature stylesheets.
- `server/src/config/`: validated server environment and shared PostgreSQL pool.
- `server/src/common/`: shared errors, utilities, and constants.
- `server/src/middleware/`: request validation, authentication integration, and error handling.
- `server/src/modules/`: backend feature modules and their route/controller/service/repository layers.
- `server/src/routes/`: API route composition.
- `server/migrations/`: versioned PostgreSQL schema changes.
- `server/seeds/`: optional, intentional development seed data; no seed data is included by default.
- `docs/`: human-maintained architecture, API, and design guidance.

## Backend request flow

```text
Routes -> Middleware -> Controllers -> Services -> Repositories -> PostgreSQL
```

Routes declare endpoints and middleware only. Middleware validates input and handles cross-cutting concerns. Controllers translate HTTP input/output and call services. Services implement business rules without depending on Express. Repositories own parameterized SQL and use the shared `pool` from `server/src/config/database.js`. No feature CRUD or authentication flows are implemented in this scaffold.

## Database architecture

PostgreSQL is accessed with the `pg` connection pool; no ORM is used. node-pg-migrate owns schema history in its default migration tracking table. Add forward SQL in each migration's `up` and the corresponding rollback SQL in `down`. Never edit the migration tracking table manually. Database schema changes should be reviewed and deployed through migrations. The `db:status` helper reads migration filenames and applied history without modifying the database.

The API currently has a lightweight health route. The server validates configuration at startup and closes the shared pool during graceful shutdown. The focus, schedule, assignment, examination, grade, and settings UIs currently use sample, in-memory data; changes do not persist to the API or database.
