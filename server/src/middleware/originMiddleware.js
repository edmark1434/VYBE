import { AppError } from '../common/errors/AppError.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * CSRF defence in depth for cookie-authenticated requests. The session cookie is
 * SameSite=Strict; additionally, state-changing requests that carry an Origin header
 * must come from one of the allowed browser origins. Requests without an Origin header
 * (server-to-server tools, tests) are allowed because browsers always send Origin on
 * cross-origin POST/PUT/PATCH/DELETE requests.
 */
export function createOriginCheck({ allowedOrigins }) {
  const allowed = new Set(allowedOrigins.map((origin) => new URL(origin).origin))

  return function originCheck(req, _res, next) {
    if (SAFE_METHODS.has(req.method)) {
      return next()
    }

    const origin = req.headers.origin
    if (origin && !allowed.has(origin)) {
      return next(new AppError('Request origin is not allowed.', 403, 'FORBIDDEN_ORIGIN'))
    }

    return next()
  }
}
