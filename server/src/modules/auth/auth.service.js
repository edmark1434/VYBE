import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { conflict, notFound, unauthorized } from '../../common/errors/AppError.js'

const DEFAULT_BCRYPT_ROUNDS = 12

export function normalizeEmail(email) {
  return String(email).trim().toLowerCase()
}

function toPublicUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    avatarUrl: user.avatarUrl,
    dailyFocusGoalMinutes: user.dailyFocusGoalMinutes,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

/**
 * Factory for the auth service. Pure business logic with injected repository
 * and JWT configuration; never depends on Express request/response objects.
 */
export function createAuthService({
  authRepository,
  jwtSecret,
  jwtExpiresIn = '1d',
  bcryptRounds = DEFAULT_BCRYPT_ROUNDS,
}) {
  function signAccessToken(userId) {
    return jwt.sign({ sub: userId }, jwtSecret, { expiresIn: jwtExpiresIn })
  }

  function verifyAccessToken(token) {
    const payload = jwt.verify(token, jwtSecret)
    if (!payload || typeof payload !== 'object' || typeof payload.sub !== 'string') {
      throw unauthorized('Invalid authentication token.')
    }

    return { userId: payload.sub }
  }

  return {
    signAccessToken,
    verifyAccessToken,

    async register({ fullName, email, password, dailyFocusGoalMinutes = 150 }) {
      const normalizedEmail = normalizeEmail(email)
      const existing = await authRepository.findByEmail(normalizedEmail)
      if (existing) {
        throw conflict('An account with this email address already exists.')
      }

      const passwordHash = await bcrypt.hash(password, bcryptRounds)
      const user = await authRepository.createUser({
        fullName: fullName.trim(),
        email: normalizedEmail,
        passwordHash,
        dailyFocusGoalMinutes,
      })

      return {
        user: toPublicUser(user),
        token: signAccessToken(user.id),
      }
    },

    async login({ email, password }) {
      const normalizedEmail = normalizeEmail(email)
      const user = await authRepository.findByEmail(normalizedEmail)

      if (!user) {
        throw unauthorized('Invalid email address or password.')
      }

      const passwordMatches = await bcrypt.compare(password, user.passwordHash)
      if (!passwordMatches) {
        throw unauthorized('Invalid email address or password.')
      }

      return {
        user: toPublicUser(user),
        token: signAccessToken(user.id),
      }
    },

    async getProfile(userId) {
      const user = await authRepository.findById(userId)
      if (!user) {
        throw notFound('User')
      }

      return toPublicUser(user)
    },

    async updateProfile(userId, input) {
      const updates = { ...input }
      if (updates.email !== undefined) {
        updates.email = normalizeEmail(updates.email)
        const existing = await authRepository.findByEmail(updates.email)
        if (existing && existing.id !== userId) {
          throw conflict('An account with this email address already exists.')
        }
      }

      const updatedUser = await authRepository.updateProfile(userId, updates)
      if (!updatedUser) {
        throw notFound('User')
      }

      return toPublicUser(updatedUser)
    },

    async updatePassword(userId, { currentPassword, newPassword }) {
      const credentials = await authRepository.findCredentialsById(userId)
      if (!credentials) {
        throw notFound('User')
      }

      const passwordMatches = await bcrypt.compare(currentPassword, credentials.passwordHash)
      if (!passwordMatches) {
        throw unauthorized('Current password is incorrect.')
      }

      const newPasswordHash = await bcrypt.hash(newPassword, bcryptRounds)
      await authRepository.updatePassword(userId, newPasswordHash)
    },

    async deleteAccount(userId) {
      const deleted = await authRepository.deleteUser(userId)
      if (!deleted) {
        throw notFound('User')
      }
    },
  }
}
