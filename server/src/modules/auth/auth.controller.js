import { AUTH_COOKIE_NAME } from '../../middleware/authMiddleware.js'

const COOKIE_MAX_AGE_MS = 24 * 60 * 60 * 1000

function getCookieOptions(isProduction) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    path: '/',
    maxAge: COOKIE_MAX_AGE_MS,
  }
}

export function createAuthController({ authService, isProduction }) {
  const cookieOptions = getCookieOptions(isProduction)

  return {
    async register(req, res) {
      const { user, token } = await authService.register(req.validated.body)
      res.cookie(AUTH_COOKIE_NAME, token, cookieOptions)
      res.status(201).json({ data: { user } })
    },

    async login(req, res) {
      const { user, token } = await authService.login(req.validated.body)
      res.cookie(AUTH_COOKIE_NAME, token, cookieOptions)
      res.status(200).json({ data: { user } })
    },

    async logout(_req, res) {
      res.clearCookie(AUTH_COOKIE_NAME, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'strict',
        path: '/',
      })
      res.status(200).json({ data: { loggedOut: true } })
    },

    async getMe(req, res) {
      const user = await authService.getProfile(req.user.id)
      res.status(200).json({ data: { user } })
    },

    async updateMe(req, res) {
      const user = await authService.updateProfile(req.user.id, req.validated.body)
      res.status(200).json({ data: { user } })
    },

    async updatePassword(req, res) {
      await authService.updatePassword(req.user.id, req.validated.body)
      res.status(200).json({ data: { updated: true } })
    },

    async deleteMe(req, res) {
      await authService.deleteAccount(req.user.id)
      res.clearCookie(AUTH_COOKIE_NAME, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'strict',
        path: '/',
      })
      res.status(200).json({ data: { deleted: true } })
    },
  }
}
