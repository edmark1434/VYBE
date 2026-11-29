import { unauthorized } from '../common/errors/AppError.js'

export const AUTH_COOKIE_NAME = 'studymate_session'

/** Parses a raw Cookie header into a plain object of decoded name/value pairs. */
export function parseCookieHeader(cookieHeader = '') {
  return cookieHeader
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .reduce((cookies, part) => {
      const separatorIndex = part.indexOf('=')
      if (separatorIndex <= 0) return cookies

      const name = part.slice(0, separatorIndex).trim()
      const rawValue = part.slice(separatorIndex + 1).trim()
      try {
        cookies[name] = decodeURIComponent(rawValue)
      } catch {
        cookies[name] = rawValue
      }
      return cookies
    }, {})
}

/**
 * Factory for the authentication middleware. The token verifier is injected so the
 * middleware can be tested without real JWT configuration.
 */
export function createAuthenticate({ verifyAccessToken }) {
  return function authenticate(req, _res, next) {
    const token = parseCookieHeader(req.headers.cookie)[AUTH_COOKIE_NAME]

    if (!token) {
      return next(unauthorized())
    }

    try {
      const { userId } = verifyAccessToken(token)
      req.user = { id: userId }
      return next()
    } catch {
      return next(unauthorized('Your session is invalid or has expired. Please log in again.'))
    }
  }
}
