const SUBJECT_COLUMNS = `
  id,
  user_id AS "userId",
  subject_name AS "subjectName",
  subject_code AS "subjectCode",
  units,
  instructor,
  room,
  semester,
  academic_year AS "academicYear",
  color,
  created_at AS "createdAt"
`

const SCHEDULE_COLUMNS = `
  ss.id,
  ss.subject_id AS "subjectId",
  ss.day_of_week AS "dayOfWeek",
  to_char(ss.start_time, 'HH24:MI') AS "startTime",
  to_char(ss.end_time, 'HH24:MI') AS "endTime",
  ss.room
`

function attachSchedulesToSubjects(subjects, schedules) {
  const schedulesBySubject = new Map()
  for (const schedule of schedules) {
    const list = schedulesBySubject.get(schedule.subjectId) ?? []
    list.push(schedule)
    schedulesBySubject.set(schedule.subjectId, list)
  }

  return subjects.map((subject) => ({
    ...subject,
    schedules: schedulesBySubject.get(subject.id) ?? [],
  }))
}

export function createSubjectsRepository(pool) {
  return {
    async listByUser(userId) {
      const [subjectsResult, schedulesResult] = await Promise.all([
        pool.query(
          `
            SELECT ${SUBJECT_COLUMNS}
            FROM subjects
            WHERE user_id = $1
            ORDER BY subject_code ASC, subject_name ASC
          `,
          [userId],
        ),
        pool.query(
          `
            SELECT ${SCHEDULE_COLUMNS}
            FROM subject_schedules ss
            INNER JOIN subjects s ON s.id = ss.subject_id
            WHERE s.user_id = $1
            ORDER BY ss.day_of_week ASC, ss.start_time ASC
          `,
          [userId],
        ),
      ])

      return attachSchedulesToSubjects(subjectsResult.rows, schedulesResult.rows)
    },

    async findByIdForUser(userId, subjectId, dbClient = pool) {
      const subjectResult = await dbClient.query(
        `
          SELECT ${SUBJECT_COLUMNS}
          FROM subjects
          WHERE id = $1 AND user_id = $2
        `,
        [subjectId, userId],
      )

      const subject = subjectResult.rows[0]
      if (!subject) {
        return null
      }

      const schedulesResult = await dbClient.query(
        `
          SELECT ${SCHEDULE_COLUMNS}
          FROM subject_schedules ss
          WHERE ss.subject_id = $1
          ORDER BY ss.day_of_week ASC, ss.start_time ASC
        `,
        [subjectId],
      )

      return {
        ...subject,
        schedules: schedulesResult.rows,
      }
    },

    async create(userId, data, dbClient = pool) {
      const result = await dbClient.query(
        `
          INSERT INTO subjects (
            user_id,
            subject_name,
            subject_code,
            units,
            instructor,
            room,
            semester,
            academic_year,
            color
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING ${SUBJECT_COLUMNS}
        `,
        [
          userId,
          data.subjectName,
          data.subjectCode,
          data.units ?? null,
          data.instructor ?? null,
          data.room ?? null,
          data.semester,
          data.academicYear,
          data.color ?? 'yellow',
        ],
      )

      return result.rows[0]
    },

    async update(userId, subjectId, fields, dbClient = pool) {
      const columnMap = {
        subjectName: 'subject_name',
        subjectCode: 'subject_code',
        units: 'units',
        instructor: 'instructor',
        room: 'room',
        semester: 'semester',
        academicYear: 'academic_year',
        color: 'color',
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
        const existing = await dbClient.query(
          `SELECT ${SUBJECT_COLUMNS} FROM subjects WHERE id = $1 AND user_id = $2`,
          [subjectId, userId],
        )
        return existing.rows[0] ?? null
      }

      values.push(subjectId, userId)

      const result = await dbClient.query(
        `
          UPDATE subjects
          SET ${updates.join(', ')}
          WHERE id = $${values.length - 1} AND user_id = $${values.length}
          RETURNING ${SUBJECT_COLUMNS}
        `,
        values,
      )

      return result.rows[0] ?? null
    },

    async remove(userId, subjectId) {
      const result = await pool.query(
        `
          DELETE FROM subjects
          WHERE id = $1 AND user_id = $2
          RETURNING id
        `,
        [subjectId, userId],
      )

      return result.rowCount > 0
    },

    async createSchedules(subjectId, schedules, dbClient = pool) {
      const created = []

      for (const schedule of schedules) {
        const result = await dbClient.query(
          `
            INSERT INTO subject_schedules (subject_id, day_of_week, start_time, end_time, room)
            VALUES ($1, $2, $3::time, $4::time, $5)
            RETURNING
              id,
              subject_id AS "subjectId",
              day_of_week AS "dayOfWeek",
              to_char(start_time, 'HH24:MI') AS "startTime",
              to_char(end_time, 'HH24:MI') AS "endTime",
              room
          `,
          [
            subjectId,
            schedule.dayOfWeek,
            schedule.startTime,
            schedule.endTime,
            schedule.room ?? null,
          ],
        )
        created.push(result.rows[0])
      }

      return created
    },

    async deleteSchedulesBySubject(subjectId, dbClient = pool) {
      await dbClient.query(
        'DELETE FROM subject_schedules WHERE subject_id = $1',
        [subjectId],
      )
    },

    async listSchedulesByUser(userId) {
      const result = await pool.query(
        `
          SELECT
            ${SCHEDULE_COLUMNS},
            s.subject_code AS "subjectCode",
            s.subject_name AS "subjectName",
            s.color AS "subjectColor"
          FROM subject_schedules ss
          INNER JOIN subjects s ON s.id = ss.subject_id
          WHERE s.user_id = $1
          ORDER BY ss.day_of_week ASC, ss.start_time ASC
        `,
        [userId],
      )

      return result.rows
    },

    async findScheduleByIdForUser(userId, scheduleId) {
      const result = await pool.query(
        `
          SELECT
            ${SCHEDULE_COLUMNS},
            s.subject_code AS "subjectCode",
            s.subject_name AS "subjectName",
            s.color AS "subjectColor"
          FROM subject_schedules ss
          INNER JOIN subjects s ON s.id = ss.subject_id
          WHERE ss.id = $1 AND s.user_id = $2
        `,
        [scheduleId, userId],
      )

      return result.rows[0] ?? null
    },

    async createScheduleForUser(userId, data) {
      const result = await pool.query(
        `
          INSERT INTO subject_schedules (subject_id, day_of_week, start_time, end_time, room)
          SELECT s.id, $2, $3::time, $4::time, $5
          FROM subjects s
          WHERE s.id = $1 AND s.user_id = $6
          RETURNING
            id,
            subject_id AS "subjectId",
            day_of_week AS "dayOfWeek",
            to_char(start_time, 'HH24:MI') AS "startTime",
            to_char(end_time, 'HH24:MI') AS "endTime",
            room
        `,
        [data.subjectId, data.dayOfWeek, data.startTime, data.endTime, data.room ?? null, userId],
      )

      if (!result.rows[0]) {
        return null
      }

      return this.findScheduleByIdForUser(userId, result.rows[0].id)
    },

    async updateScheduleForUser(userId, scheduleId, fields) {
      const columnMap = {
        subjectId: 'subject_id',
        dayOfWeek: 'day_of_week',
        startTime: 'start_time',
        endTime: 'end_time',
        room: 'room',
      }

      const updates = []
      const values = []

      for (const [key, column] of Object.entries(columnMap)) {
        if (fields[key] !== undefined) {
          values.push(fields[key])
          const cast = key === 'startTime' || key === 'endTime' ? '::time' : ''
          updates.push(`${column} = $${values.length}${cast}`)
        }
      }

      if (updates.length === 0) {
        return this.findScheduleByIdForUser(userId, scheduleId)
      }

      values.push(scheduleId, userId)

      const result = await pool.query(
        `
          UPDATE subject_schedules ss
          SET ${updates.join(', ')}
          FROM subjects s
          WHERE ss.id = $${values.length - 1}
            AND ss.subject_id = s.id
            AND s.user_id = $${values.length}
          RETURNING ss.id
        `,
        values,
      )

      if (!result.rows[0]) {
        return null
      }

      return this.findScheduleByIdForUser(userId, result.rows[0].id)
    },

    async removeScheduleForUser(userId, scheduleId) {
      const result = await pool.query(
        `
          DELETE FROM subject_schedules ss
          USING subjects s
          WHERE ss.id = $1
            AND ss.subject_id = s.id
            AND s.user_id = $2
          RETURNING ss.id
        `,
        [scheduleId, userId],
      )

      return result.rowCount > 0
    },
  }
}
