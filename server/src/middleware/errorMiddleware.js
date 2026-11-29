import { AppError } from '../common/errors/AppError.js'

// PostgreSQL error codes that represent invalid client input rather than server faults.
// Constraint names, SQL, and values are never echoed to the client.
const DATABASE_ERROR_RESPONSES = {
  23505: { statusCode: 409, code: 'CONFLICT', message: 'A record with the same unique values already exists.' },
  23503: { statusCode: 400, code: 'INVALID_REFERENCE', message: 'A referenced record does not exist.' },
  23514: { statusCode: 400, code: 'CONSTRAINT_VIOLATION', message: 'The request contains values the database rejected.' },
  23502: { statusCode: 400, code: 'CONSTRAINT_VIOLATION', message: 'A required value is missing.' },
  '22P02': { statusCode: 400, code: 'INVALID_INPUT', message: 'The request contains a value with an invalid format.' },
  22007: { statusCode: 400, code: 'INVALID_INPUT', message: 'The request contains an invalid date or time.' },
  22008: { statusCode: 400, code: 'INVALID_INPUT', message: 'The request contains a date or time out of range.' },
  22003: { statusCode: 400, code: 'INVALID_INPUT', message: 'The request contains a number out of range.' },
}

export function notFoundMiddleware(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.path}`, 404, 'NOT_FOUND'))
}

function toAppError(error) {
  if (error instanceof AppError) {
    return error
  }

  const databaseResponse = typeof error?.code === 'string' ? DATABASE_ERROR_RESPONSES[error.code] : undefined
  if (databaseResponse) {
    return new AppError(databaseResponse.message, databaseResponse.statusCode, databaseResponse.code)
  }

  return null
}

export function errorMiddleware(error, _req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  const appError = toAppError(error)
  const statusCode =
    appError
      ? appError.statusCode
      : Number.isInteger(error.status) && error.status >= 400 && error.status <= 599
        ? error.status
        : 500
  const isExpectedError = appError !== null || statusCode < 500

  if (!isExpectedError) {
    console.error(error)
  }

  res.status(statusCode).json({
    error: {
      code: appError ? appError.code : statusCode === 500 ? 'INTERNAL_SERVER_ERROR' : 'BAD_REQUEST',
      message: appError
        ? appError.message
        : isExpectedError
          ? 'The request could not be processed.'
          : 'An unexpected error occurred.',
      ...(appError?.details ? { details: appError.details } : {}),
    },
  })
}
