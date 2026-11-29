const USER_PUBLIC_COLUMNS = `
  id,
  full_name AS "fullName",
  email,
  avatar_url AS "avatarUrl",
  daily_focus_goal_minutes AS "dailyFocusGoalMinutes",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
`

/**
 * Factory for the auth/user repository. Accepts the shared PostgreSQL pool
 * (or a mock queryable in unit tests) and contains only parameterized SQL.
 */
export function createAuthRepository(pool) {
  return {
    async findByEmail(email) {
      const result = await pool.query(
        `
          SELECT
            ${USER_PUBLIC_COLUMNS},
            password_hash AS "passwordHash"
          FROM users
          WHERE email = $1
        `,
        [email],
      )

      return result.rows[0] ?? null
    },

    async findById(userId) {
      const result = await pool.query(
        `
          SELECT ${USER_PUBLIC_COLUMNS}
          FROM users
          WHERE id = $1
        `,
        [userId],
      )

      return result.rows[0] ?? null
    },

    async findCredentialsById(userId) {
      const result = await pool.query(
        `
          SELECT
            id,
            email,
            password_hash AS "passwordHash"
          FROM users
          WHERE id = $1
        `,
        [userId],
      )

      return result.rows[0] ?? null
    },

    async createUser({ fullName, email, passwordHash, dailyFocusGoalMinutes }) {
      const result = await pool.query(
        `
          INSERT INTO users (full_name, email, password_hash, daily_focus_goal_minutes)
          VALUES ($1, $2, $3, $4)
          RETURNING ${USER_PUBLIC_COLUMNS}
        `,
        [fullName, email, passwordHash, dailyFocusGoalMinutes],
      )

      return result.rows[0]
    },

    async updateProfile(userId, fields) {
      const updates = []
      const values = []

      if (fields.fullName !== undefined) {
        values.push(fields.fullName)
        updates.push(`full_name = $${values.length}`)
      }
      if (fields.email !== undefined) {
        values.push(fields.email)
        updates.push(`email = $${values.length}`)
      }
      if (fields.avatarUrl !== undefined) {
        values.push(fields.avatarUrl)
        updates.push(`avatar_url = $${values.length}`)
      }
      if (fields.dailyFocusGoalMinutes !== undefined) {
        values.push(fields.dailyFocusGoalMinutes)
        updates.push(`daily_focus_goal_minutes = $${values.length}`)
      }

      if (updates.length === 0) {
        return this.findById(userId)
      }

      updates.push('updated_at = now()')
      values.push(userId)

      const result = await pool.query(
        `
          UPDATE users
          SET ${updates.join(', ')}
          WHERE id = $${values.length}
          RETURNING ${USER_PUBLIC_COLUMNS}
        `,
        values,
      )

      return result.rows[0] ?? null
    },

    async updatePassword(userId, passwordHash) {
      const result = await pool.query(
        `
          UPDATE users
          SET password_hash = $1, updated_at = now()
          WHERE id = $2
          RETURNING id
        `,
        [passwordHash, userId],
      )

      return result.rowCount > 0
    },

    async deleteUser(userId) {
      const result = await pool.query(
        `
          DELETE FROM users
          WHERE id = $1
          RETURNING id
        `,
        [userId],
      )

      return result.rowCount > 0
    },
  }
}
