# API Reference

The API is mounted at `/api` and follows the modular flow:

```text
Routes -> Middleware -> Controllers -> Services -> Repositories -> Shared PostgreSQL Pool
```

## Envelopes

- **Success:** `{ "data": ... }`
- **Error:** `{ "error": { "code": "...", "message": "...", "details": ... } }`

Stack traces, raw SQL, constraint names, tokens, and secrets are never returned to clients.

## Authentication & Security

- Passwords are hashed with `bcrypt` and never stored or returned in plaintext.
- Emails are trimmed and lowercased before registration and lookup.
- Sessions use a signed JWT stored in an `HttpOnly`, `SameSite=Strict` cookie (`studymate_session`, with `Secure` enabled in production).
- CORS allows only `CLIENT_URL` with `credentials: true`.
- State-changing requests (`POST`, `PATCH`, `PUT`, `DELETE`) carrying an `Origin` header must match `CLIENT_URL`.
- Every protected query is scoped to `req.user.id` and backed by PostgreSQL composite ownership foreign keys.

## Endpoints

### Health
- `GET /api/health` — Returns `{ "data": { "status": "ok" } }`.

### Auth & Profile
- `POST /api/auth/register` — Body: `{ fullName, email, password (min 8), dailyFocusGoalMinutes? (1–1440) }`. Sets session cookie and returns `{ user }`.
- `POST /api/auth/login` — Body: `{ email, password }`. Sets session cookie and returns `{ user }`.
- `POST /api/auth/logout` — Clears session cookie.
- `GET /api/auth/me` *(auth)* — Returns authenticated `{ user }`.
- `PATCH /api/auth/me` *(auth)* — Body (at least one field): `{ fullName?, email?, avatarUrl?, dailyFocusGoalMinutes? }`.
- `PATCH /api/auth/password` *(auth)* — Body: `{ currentPassword, newPassword }`.
- `DELETE /api/auth/me` *(auth)* — Permanently deletes the user and cascades owned records, clearing the session cookie.

### Subjects & Schedules
- `GET /api/subjects` *(auth)* — Lists the user's subjects with nested `schedules` arrays.
- `POST /api/subjects` *(auth)* — Creates a subject and optional `schedules` array in a single PostgreSQL transaction.
  - Body: `{ subjectName, subjectCode, units?, instructor?, room?, semester, academicYear, color?, schedules?: [{ dayOfWeek (1–7), startTime (HH:MM), endTime (HH:MM > startTime), room? }] }`.
- `GET /api/subjects/:subjectId` *(auth)* — Returns a single owned subject with its `schedules`.
- `PATCH /api/subjects/:subjectId` *(auth)* — Updates subject fields and optionally replaces `schedules` inside a transaction.
- `DELETE /api/subjects/:subjectId` *(auth)* — Deletes an owned subject.
- `GET /api/schedules` *(auth)* — Lists all `subject_schedules` rows owned by the user with subject metadata.
- `POST /api/schedules` *(auth)* — Adds a single schedule row to an owned subject.
- `PATCH /api/schedules/:scheduleId` *(auth)* — Updates an owned schedule row (verifies `endTime > startTime` and target subject ownership).
- `DELETE /api/schedules/:scheduleId` *(auth)* — Deletes an owned schedule row.

### Assignments
- `GET /api/assignments` *(auth)* — Query: `subjectId?`, `status?`, `priority?`, `search?`.
- `POST /api/assignments` *(auth)* — Body: `{ subjectId, title, description?, dueDate? (ISO 8601), priority? ('low'|'medium'|'high'), status? ('pending'|'in_progress'|'completed'), submissionUrl? }`. Sets `completedAt` automatically when created as `completed`.
- `GET /api/assignments/:assignmentId` *(auth)* — Returns an owned assignment.
- `PATCH /api/assignments/:assignmentId` *(auth)* — Updates fields and automatically sets/clears `completedAt` when `status` transitions to/from `completed`.
- `DELETE /api/assignments/:assignmentId` *(auth)* — Deletes an owned assignment.

### Examinations
- `GET /api/examinations` *(auth)* — Query: `subjectId?`, `examType? ('quiz'|'midterm'|'final')`, `timeframe? ('all'|'upcoming'|'past')`.
  - **Upcoming vs. Past rule:** No extra `completed` column is stored on `examinations`. Each exam's `phase` is derived dynamically from `exam_date`: `upcoming` when `exam_date >= now()`, and `past` when `exam_date < now()`.
- `POST /api/examinations` *(auth)* — Body: `{ subjectId, title, examType, examDate (ISO 8601), location?, coverage?, notes? }`.
- `GET /api/examinations/:examinationId` *(auth)* — Returns an owned examination.
- `PATCH /api/examinations/:examinationId` *(auth)* — Updates an owned examination.
- `DELETE /api/examinations/:examinationId` *(auth)* — Deletes an owned examination.

### Focus Sessions (`study_sessions`)
- `GET /api/focus/summary` *(auth)* — Query: `timeZone? (IANA, default UTC)`, `limit? (1–50)`. Returns `{ completedSessions, focusedMinutes, dailyFocusGoalMinutes, activeSession, recentSessions }`.
- `GET /api/focus/sessions` *(auth)* — Query: `subjectId?`, `sessionType?`, `limit?`. Lists finished sessions.
- `POST /api/focus/sessions` *(auth)* — Starts a new active session (`{ subjectId?, assignmentId?, sessionType, durationMinutes }`), interrupting any stale active session in a transaction.
- `PATCH /api/focus/sessions/:sessionId` *(auth)* — Completes or interrupts an active session (`{ status: 'completed' | 'interrupted', actualDurationMinutes? }`).

### Grades (`assessments` & `assessment_scores`)
- `GET /api/grades/summary` *(auth)* — Returns `{ overallAverage, gradedSubjectsCount, totalSubjectsCount, subjects }` with per-assessment percentages and per-subject weighted grades.
- `GET /api/grades/assessments` *(auth)* — Query: `subjectId?`.
- `POST /api/grades/assessments` *(auth)* — Body: `{ subjectId, title, category?, weightPercentage? (0–100) }`.
- `PATCH /api/grades/assessments/:assessmentId` *(auth)* — Updates an owned assessment.
- `DELETE /api/grades/assessments/:assessmentId` *(auth)* — Deletes an owned assessment and its scores.
- `POST /api/grades/assessments/:assessmentId/scores` *(auth)* — Body: `{ title, score (>= 0), totalPoints (> 0, >= score), dateReceived? (YYYY-MM-DD), remarks? }`.
- `PATCH /api/grades/scores/:scoreId` *(auth)* — Updates an owned score.
- `DELETE /api/grades/scores/:scoreId` *(auth)* — Deletes an owned score.
