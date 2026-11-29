export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_SERVER_ERROR', details) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.code = code
    this.details = details
  }
}

export function notFound(resourceName) {
  return new AppError(`${resourceName} not found.`, 404, 'NOT_FOUND')
}

export function badRequest(message, details) {
  return new AppError(message, 400, 'BAD_REQUEST', details)
}

export function conflict(message) {
  return new AppError(message, 409, 'CONFLICT')
}

export function unauthorized(message = 'Authentication is required.') {
  return new AppError(message, 401, 'UNAUTHORIZED')
}
