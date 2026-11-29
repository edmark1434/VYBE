const EXAMINATION_COLUMNS = `
  e.id,
  e.user_id AS "userId",
  e.subject_id AS "subjectId",
  e.title,
  e.exam_type AS "examType",
  e.exam_date AS "examDate",
  e.location,
  e.coverage,
  e.notes,
  e.created_at AS "createdAt",
  s.subject_code AS "subjectCode",
  s.subject_name AS "subjectName",
  s.color AS "subjectColor"
`

export function createExaminationsRepository(pool) {
  return {
    async listByUser(userId, filters = {}) {
      const conditions = ['e.user_id = $1']
      const values = [userId]

      if (filters.subjectId) {
        values.push(filters.subjectId)
        conditions.push(`e.subject_id = $${values.length}`)
      }
      if (filters.examType) {
        values.push(filters.examType)
        conditions.push(`e.exam_type = $${values.length}`)
      }
      if (filters.timeframe === 'upcoming') {
        conditions.push('e.exam_date >= now()')
      } else if (filters.timeframe === 'past') {
        conditions.push('e.exam_date < now()')
      }

      const orderDirection = filters.timeframe === 'past' ? 'DESC' : 'ASC'

      const result = await pool.query(
        `
          SELECT ${EXAMINATION_COLUMNS}
          FROM examinations e
          INNER JOIN subjects s ON s.id = e.subject_id
          WHERE ${conditions.join(' AND ')}
          ORDER BY e.exam_date ${orderDirection}, e.created_at DESC
        `,
        values,
      )

      return result.rows
    },

    async findByIdForUser(userId, examinationId) {
      const result = await pool.query(
        `
          SELECT ${EXAMINATION_COLUMNS}
          FROM examinations e
          INNER JOIN subjects s ON s.id = e.subject_id
          WHERE e.id = $1 AND e.user_id = $2
        `,
        [examinationId, userId],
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
          INSERT INTO examinations (
            user_id,
            subject_id,
            title,
            exam_type,
            exam_date,
            location,
            coverage,
            notes
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING id
        `,
        [
          userId,
          data.subjectId,
          data.title,
          data.examType,
          data.examDate,
          data.location ?? null,
          data.coverage ?? null,
          data.notes ?? null,
        ],
      )

      return this.findByIdForUser(userId, result.rows[0].id)
    },

    async update(userId, examinationId, fields) {
      const columnMap = {
        subjectId: 'subject_id',
        title: 'title',
        examType: 'exam_type',
        examDate: 'exam_date',
        location: 'location',
        coverage: 'coverage',
        notes: 'notes',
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
        return this.findByIdForUser(userId, examinationId)
      }

      values.push(examinationId, userId)

      const result = await pool.query(
        `
          UPDATE examinations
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

    async remove(userId, examinationId) {
      const result = await pool.query(
        `
          DELETE FROM examinations
          WHERE id = $1 AND user_id = $2
          RETURNING id
        `,
        [examinationId, userId],
      )

      return result.rowCount > 0
    },
  }
}
