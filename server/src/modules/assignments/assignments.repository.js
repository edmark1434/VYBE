const ASSIGNMENT_COLUMNS = `
  a.id,
  a.user_id AS "userId",
  a.subject_id AS "subjectId",
  a.title,
  a.description,
  a.due_date AS "dueDate",
  a.priority,
  a.status,
  a.submission_url AS "submissionUrl",
  a.completed_at AS "completedAt",
  a.created_at AS "createdAt",
  s.subject_code AS "subjectCode",
  s.subject_name AS "subjectName",
  s.color AS "subjectColor"
`

export function createAssignmentsRepository(pool) {
  return {
    async listByUser(userId, filters = {}) {
      const conditions = ['a.user_id = $1']
      const values = [userId]

      if (filters.subjectId) {
        values.push(filters.subjectId)
        conditions.push(`a.subject_id = $${values.length}`)
      }
      if (filters.status) {
        values.push(filters.status)
        conditions.push(`a.status = $${values.length}`)
      }
      if (filters.priority) {
        values.push(filters.priority)
        conditions.push(`a.priority = $${values.length}`)
      }
      if (filters.search) {
        values.push(`%${filters.search}%`)
        conditions.push(
          `(a.title ILIKE $${values.length} OR COALESCE(a.description, '') ILIKE $${values.length} OR s.subject_code ILIKE $${values.length} OR s.subject_name ILIKE $${values.length})`,
        )
      }

      const result = await pool.query(
        `
          SELECT ${ASSIGNMENT_COLUMNS}
          FROM assignments a
          INNER JOIN subjects s ON s.id = a.subject_id
          WHERE ${conditions.join(' AND ')}
          ORDER BY a.due_date ASC NULLS LAST, a.created_at DESC
        `,
        values,
      )

      return result.rows
    },

    async findByIdForUser(userId, assignmentId) {
      const result = await pool.query(
        `
          SELECT ${ASSIGNMENT_COLUMNS}
          FROM assignments a
          INNER JOIN subjects s ON s.id = a.subject_id
          WHERE a.id = $1 AND a.user_id = $2
        `,
        [assignmentId, userId],
      )

      return result.rows[0] ?? null
    },

    async subjectOwnedByUser(userId, subjectId) {
      const result = await pool.query(
        'SELECT 1 FROM subjects WHERE id = $1 AND user_id = $2',
        [subjectId, userId],
      )
      return result.rowCount > 0
    },

    async create(userId, data) {
      const result = await pool.query(
        `
          INSERT INTO assignments (
            user_id,
            subject_id,
            title,
            description,
            due_date,
            priority,
            status,
            submission_url,
            completed_at
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING id
        `,
        [
          userId,
          data.subjectId,
          data.title,
          data.description ?? null,
          data.dueDate ?? null,
          data.priority,
          data.status,
          data.submissionUrl ?? null,
          data.completedAt ?? null,
        ],
      )

      return this.findByIdForUser(userId, result.rows[0].id)
    },

    async update(userId, assignmentId, fields) {
      const columnMap = {
        subjectId: 'subject_id',
        title: 'title',
        description: 'description',
        dueDate: 'due_date',
        priority: 'priority',
        status: 'status',
        submissionUrl: 'submission_url',
        completedAt: 'completed_at',
      }

      const updates = []
      const values = []

      for (const [key, column] of Object.entries(columnMap)) {
        if (fields[key] !== undefined) {
          values.push(fields[key])
          updates.push(`${column} = $${values.length}`)
        }
      }

      if (updates.length === 0) {
        return this.findByIdForUser(userId, assignmentId)
      }

      values.push(assignmentId, userId)

      const result = await pool.query(
        `
          UPDATE assignments
          SET ${updates.join(', ')}
          WHERE id = $${values.length - 1} AND user_id = $${values.length}
          RETURNING id
        `,
        values,
      )

      if (!result.rows[0]) {
        return null
      }

      return this.findByIdForUser(userId, result.rows[0].id)
    },

    async remove(userId, assignmentId) {
      const result = await pool.query(
        `
          DELETE FROM assignments
          WHERE id = $1 AND user_id = $2
          RETURNING id
        `,
        [assignmentId, userId],
      )

      return result.rowCount > 0
    },
  }
}
