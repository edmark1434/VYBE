const SESSION_COLUMNS = `
  ss.id,
  ss.user_id AS "userId",
  ss.subject_id AS "subjectId",
  ss.assignment_id AS "assignmentId",
  ss.session_type AS "sessionType",
  ss.duration_minutes AS "durationMinutes",
  ss.actual_duration_minutes AS "actualDurationMinutes",
  ss.status,
  ss.started_at AS "startedAt",
  ss.ended_at AS "endedAt",
  ss.created_at AS "createdAt",
  s.subject_code AS "subjectCode",
  s.subject_name AS "subjectName",
  s.color AS "subjectColor",
  a.title AS "assignmentTitle"
`

export function createFocusRepository(pool) {
  return {
    async findSubjectOwnedByUser(userId, subjectId, dbClient = pool) {
      const result = await dbClient.query(
        'SELECT id FROM subjects WHERE id = $1 AND user_id = $2',
        [subjectId, userId],
      )
      return result.rows[0] ?? null
    },

    async findAssignmentOwnedByUser(userId, assignmentId, dbClient = pool) {
      const result = await dbClient.query(
        'SELECT id, subject_id AS "subjectId" FROM assignments WHERE id = $1 AND user_id = $2',
        [assignmentId, userId],
      )
      return result.rows[0] ?? null
    },

    async findByIdForUser(userId, sessionId, dbClient = pool) {
      const result = await dbClient.query(
        `
          SELECT ${SESSION_COLUMNS}
          FROM study_sessions ss
          LEFT JOIN subjects s ON s.id = ss.subject_id
          LEFT JOIN assignments a ON a.id = ss.assignment_id
          WHERE ss.id = $1 AND ss.user_id = $2
        `,
        [sessionId, userId],
      )
      return result.rows[0] ?? null
    },

    async findActiveByUser(userId, dbClient = pool) {
      const result = await dbClient.query(
        `
          SELECT ${SESSION_COLUMNS}
          FROM study_sessions ss
          LEFT JOIN subjects s ON s.id = ss.subject_id
          LEFT JOIN assignments a ON a.id = ss.assignment_id
          WHERE ss.user_id = $1 AND ss.ended_at IS NULL
          LIMIT 1
        `,
        [userId],
      )
      return result.rows[0] ?? null
    },

    async interruptActiveByUser(userId, dbClient = pool) {
      await dbClient.query(
        `
          UPDATE study_sessions
          SET
            status = 'interrupted',
            ended_at = now(),
            actual_duration_minutes = LEAST(
              1440,
              GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (now() - started_at)) / 60)::int)
            )
          WHERE user_id = $1 AND ended_at IS NULL
        `,
        [userId],
      )
    },

    async createActive(userId, data, dbClient = pool) {
      const result = await dbClient.query(
        `
          INSERT INTO study_sessions (
            user_id,
            subject_id,
            assignment_id,
            session_type,
            duration_minutes
          )
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id
        `,
        [
          userId,
          data.subjectId ?? null,
          data.assignmentId ?? null,
          data.sessionType,
          data.durationMinutes,
        ],
      )

      return this.findByIdForUser(userId, result.rows[0].id, dbClient)
    },

    async finishByIdForUser(userId, sessionId, { status, actualDurationMinutes, endedAt }) {
      const result = await pool.query(
        `
          UPDATE study_sessions
          SET
            status = $1,
            actual_duration_minutes = $2,
            ended_at = $3
          WHERE id = $4 AND user_id = $5 AND ended_at IS NULL
          RETURNING id
        `,
        [status, actualDurationMinutes, endedAt, sessionId, userId],
      )

      if (!result.rows[0]) {
        return null
      }

      return this.findByIdForUser(userId, result.rows[0].id)
    },

    async listSessionsByUser(userId, filters = {}) {
      const conditions = ['ss.user_id = $1', 'ss.ended_at IS NOT NULL']
      const values = [userId]

      if (filters.subjectId) {
        values.push(filters.subjectId)
        conditions.push(`ss.subject_id = $${values.length}`)
      }
      if (filters.sessionType) {
        values.push(filters.sessionType)
        conditions.push(`ss.session_type = $${values.length}`)
      }

      values.push(filters.limit ?? 20)

      const result = await pool.query(
        `
          SELECT ${SESSION_COLUMNS}
          FROM study_sessions ss
          LEFT JOIN subjects s ON s.id = ss.subject_id
          LEFT JOIN assignments a ON a.id = ss.assignment_id
          WHERE ${conditions.join(' AND ')}
          ORDER BY ss.ended_at DESC, ss.created_at DESC
          LIMIT $${values.length}
        `,
        values,
      )

      return result.rows
    },

    async getTodayTotalsAndGoal(userId, timeZone) {
      const result = await pool.query(
        `
          SELECT
            u.daily_focus_goal_minutes AS "dailyFocusGoalMinutes",
            COALESCE(
              COUNT(ss.id) FILTER (
                WHERE ss.session_type = 'focus'
                  AND ss.status = 'completed'
                  AND ss.ended_at IS NOT NULL
                  AND (ss.ended_at AT TIME ZONE $2)::date = (now() AT TIME ZONE $2)::date
              ),
              0
            )::int AS "completedSessions",
            COALESCE(
              SUM(ss.actual_duration_minutes) FILTER (
                WHERE ss.session_type = 'focus'
                  AND ss.status = 'completed'
                  AND ss.ended_at IS NOT NULL
                  AND (ss.ended_at AT TIME ZONE $2)::date = (now() AT TIME ZONE $2)::date
              ),
              0
            )::int AS "focusedMinutes"
          FROM users u
          LEFT JOIN study_sessions ss ON ss.user_id = u.id
          WHERE u.id = $1
          GROUP BY u.id
        `,
        [userId, timeZone],
      )

      return result.rows[0] ?? null
    },
  }
}
