const ASSESSMENT_COLUMNS = `
  a.id,
  a.subject_id AS "subjectId",
  a.title,
  a.category,
  a.weight_percentage AS "weightPercentage",
  a.created_at AS "createdAt"
`

const SCORE_COLUMNS = `
  sc.id,
  sc.assessment_id AS "assessmentId",
  sc.title,
  sc.score,
  sc.total_points AS "totalPoints",
  sc.date_received AS "dateReceived",
  sc.remarks
`

export function createGradesRepository(pool) {
  return {
    async listSubjectsByUser(userId) {
      const result = await pool.query(
        `
          SELECT
            id,
            subject_code AS "subjectCode",
            subject_name AS "subjectName",
            color,
            semester,
            academic_year AS "academicYear"
          FROM subjects
          WHERE user_id = $1
          ORDER BY subject_code ASC, subject_name ASC
        `,
        [userId],
      )
      return result.rows
    },

    async listAssessmentsByUser(userId, subjectId) {
      const conditions = ['s.user_id = $1']
      const values = [userId]

      if (subjectId) {
        values.push(subjectId)
        conditions.push(`a.subject_id = $${values.length}`)
      }

      const result = await pool.query(
        `
          SELECT ${ASSESSMENT_COLUMNS}
          FROM assessments a
          INNER JOIN subjects s ON s.id = a.subject_id
          WHERE ${conditions.join(' AND ')}
          ORDER BY a.created_at ASC, a.title ASC
        `,
        values,
      )
      return result.rows
    },

    async listScoresByUser(userId, subjectId) {
      const conditions = ['s.user_id = $1']
      const values = [userId]

      if (subjectId) {
        values.push(subjectId)
        conditions.push(`a.subject_id = $${values.length}`)
      }

      const result = await pool.query(
        `
          SELECT ${SCORE_COLUMNS}
          FROM assessment_scores sc
          INNER JOIN assessments a ON a.id = sc.assessment_id
          INNER JOIN subjects s ON s.id = a.subject_id
          WHERE ${conditions.join(' AND ')}
          ORDER BY sc.date_received ASC NULLS LAST, sc.title ASC
        `,
        values,
      )
      return result.rows
    },

    async findAssessmentByIdForUser(userId, assessmentId) {
      const result = await pool.query(
        `
          SELECT ${ASSESSMENT_COLUMNS}
          FROM assessments a
          INNER JOIN subjects s ON s.id = a.subject_id
          WHERE a.id = $1 AND s.user_id = $2
        `,
        [assessmentId, userId],
      )
      return result.rows[0] ?? null
    },

    async findScoreByIdForUser(userId, scoreId) {
      const result = await pool.query(
        `
          SELECT ${SCORE_COLUMNS}
          FROM assessment_scores sc
          INNER JOIN assessments a ON a.id = sc.assessment_id
          INNER JOIN subjects s ON s.id = a.subject_id
          WHERE sc.id = $1 AND s.user_id = $2
        `,
        [scoreId, userId],
      )
      return result.rows[0] ?? null
    },

    async createAssessmentForUser(userId, data) {
      const result = await pool.query(
        `
          INSERT INTO assessments (subject_id, title, category, weight_percentage)
          SELECT s.id, $2, $3, $4
          FROM subjects s
          WHERE s.id = $1 AND s.user_id = $5
          RETURNING
            id,
            subject_id AS "subjectId",
            title,
            category,
            weight_percentage AS "weightPercentage",
            created_at AS "createdAt"
        `,
        [
          data.subjectId,
          data.title,
          data.category ?? null,
          data.weightPercentage ?? null,
          userId,
        ],
      )
      return result.rows[0] ?? null
    },

    async updateAssessmentForUser(userId, assessmentId, fields) {
      const columnMap = {
        title: 'title',
        category: 'category',
        weightPercentage: 'weight_percentage',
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
        return this.findAssessmentByIdForUser(userId, assessmentId)
      }

      values.push(assessmentId, userId)

      const result = await pool.query(
        `
          UPDATE assessments a
          SET ${updates.join(', ')}
          FROM subjects s
          WHERE a.id = $${values.length - 1}
            AND a.subject_id = s.id
            AND s.user_id = $${values.length}
          RETURNING ${ASSESSMENT_COLUMNS}
        `,
        values,
      )
      return result.rows[0] ?? null
    },

    async removeAssessmentForUser(userId, assessmentId) {
      const result = await pool.query(
        `
          DELETE FROM assessments a
          USING subjects s
          WHERE a.id = $1
            AND a.subject_id = s.id
            AND s.user_id = $2
          RETURNING a.id
        `,
        [assessmentId, userId],
      )
      return result.rowCount > 0
    },

    async createScoreForUser(userId, assessmentId, data) {
      const result = await pool.query(
        `
          INSERT INTO assessment_scores (
            assessment_id,
            title,
            score,
            total_points,
            date_received,
            remarks
          )
          SELECT a.id, $2, $3, $4, $5, $6
          FROM assessments a
          INNER JOIN subjects s ON s.id = a.subject_id
          WHERE a.id = $1 AND s.user_id = $7
          RETURNING
            id,
            assessment_id AS "assessmentId",
            title,
            score,
            total_points AS "totalPoints",
            date_received AS "dateReceived",
            remarks
        `,
        [
          assessmentId,
          data.title,
          data.score,
          data.totalPoints,
          data.dateReceived ?? null,
          data.remarks ?? null,
          userId,
        ],
      )
      return result.rows[0] ?? null
    },

    async updateScoreForUser(userId, scoreId, fields) {
      const columnMap = {
        title: 'title',
        score: 'score',
        totalPoints: 'total_points',
        dateReceived: 'date_received',
        remarks: 'remarks',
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
        return this.findScoreByIdForUser(userId, scoreId)
      }

      values.push(scoreId, userId)

      const result = await pool.query(
        `
          UPDATE assessment_scores sc
          SET ${updates.join(', ')}
          FROM assessments a
          INNER JOIN subjects s ON s.id = a.subject_id
          WHERE sc.id = $${values.length - 1}
            AND sc.assessment_id = a.id
            AND s.user_id = $${values.length}
          RETURNING ${SCORE_COLUMNS}
        `,
        values,
      )
      return result.rows[0] ?? null
    },

    async removeScoreForUser(userId, scoreId) {
      const result = await pool.query(
        `
          DELETE FROM assessment_scores sc
          USING assessments a, subjects s
          WHERE sc.id = $1
            AND sc.assessment_id = a.id
            AND a.subject_id = s.id
            AND s.user_id = $2
          RETURNING sc.id
        `,
        [scoreId, userId],
      )
      return result.rowCount > 0
    },
  }
}
