# API conventions

The API is mounted at `/api`. Use resource-oriented paths and HTTP methods; routes should contain no business logic. Validate all untrusted path, query, and body values with Zod before they reach a controller or service.

## Success response

Successful endpoints return JSON with a `data` property:

```json
{
  "data": {
    "status": "ok"
  }
}
```

## Error response

Errors use a stable `error` envelope. Do not expose stack traces, SQL, tokens, or internal exception details to clients.

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {}
  }
}
```

Use appropriate HTTP status codes. Central error middleware converts known application errors into this format and reports unexpected server errors without leaking implementation details. Services return domain results or throw application errors; they must not know about Express request/response objects.

## Current endpoint

- `GET /api/health` returns the API process status. It does not assert PostgreSQL connectivity.

Feature endpoints, authentication, and feature-specific response schemas are intentionally not part of this initialization scaffold.
