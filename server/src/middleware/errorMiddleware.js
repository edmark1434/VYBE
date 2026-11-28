import { AppError } from '../common/errors/AppError.js'

export function notFoundMiddleware(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.path}`, 404, 'NOT_FOUND'))
}

export function errorMiddleware(error, _req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  const statusCode =
    error instanceof AppError
      ? error.statusCode
      : Number.isInteger(error.status) && error.status >= 400 && error.status <= 599
        ? error.status
        : 500
  const isExpectedError = error instanceof AppError || statusCode < 500

  if (!isExpectedError) {
    console.error(error)
  }

  res.status(statusCode).json({
    error: {
      code: error instanceof AppError ? error.code : statusCode === 500 ? 'INTERNAL_SERVER_ERROR' : 'BAD_REQUEST',
      message: isExpectedError ? error.message : 'An unexpected error occurred.',
      ...(error instanceof AppError && error.details ? { details: error.details } : {}),
    },
  })
}
