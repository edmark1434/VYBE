import { AppError } from '../common/errors/AppError.js'

export function validateMiddleware(schema, target = 'body') {
  return function validateRequest(req, _res, next) {
    const result = schema.safeParse(req[target])

    if (!result.success) {
      return next(
        new AppError(
          'Request validation failed.',
          400,
          'VALIDATION_ERROR',
          result.error.flatten(),
        ),
      )
    }

    req.validated = {
      ...req.validated,
      [target]: result.data,
    }
    return next()
  }
}
