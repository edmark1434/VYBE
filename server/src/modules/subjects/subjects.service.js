import { badRequest, notFound } from '../../common/errors/AppError.js'

export function createSubjectsService({ subjectsRepository, runInTransaction }) {
  return {
    async listSubjects(userId) {
      return subjectsRepository.listByUser(userId)
    },

    async getSubject(userId, subjectId) {
      const subject = await subjectsRepository.findByIdForUser(userId, subjectId)
      if (!subject) {
        throw notFound('Subject')
      }
      return subject
    },

    async createSubject(userId, input) {
      const { schedules = [], ...subjectData } = input

      return runInTransaction(async (client) => {
        const subject = await subjectsRepository.create(userId, subjectData, client)
        const createdSchedules =
          schedules.length > 0
            ? await subjectsRepository.createSchedules(subject.id, schedules, client)
            : []

        return {
          ...subject,
          schedules: createdSchedules,
        }
      })
    },

    async updateSubject(userId, subjectId, input) {
      const { schedules, ...subjectFields } = input

      return runInTransaction(async (client) => {
        const updatedSubject = await subjectsRepository.update(
          userId,
          subjectId,
          subjectFields,
          client,
        )

        if (!updatedSubject) {
          throw notFound('Subject')
        }

        if (schedules !== undefined) {
          await subjectsRepository.deleteSchedulesBySubject(subjectId, client)
          const replacedSchedules =
            schedules.length > 0
              ? await subjectsRepository.createSchedules(subjectId, schedules, client)
              : []

          return {
            ...updatedSubject,
            schedules: replacedSchedules,
          }
        }

        const fullSubject = await subjectsRepository.findByIdForUser(userId, subjectId, client)
        return fullSubject
      })
    },

    async deleteSubject(userId, subjectId) {
      const deleted = await subjectsRepository.remove(userId, subjectId)
      if (!deleted) {
        throw notFound('Subject')
      }
    },

    async listSchedules(userId) {
      return subjectsRepository.listSchedulesByUser(userId)
    },

    async createSchedule(userId, input) {
      const created = await subjectsRepository.createScheduleForUser(userId, input)
      if (!created) {
        throw notFound('Subject')
      }
      return created
    },

    async updateSchedule(userId, scheduleId, input) {
      const existing = await subjectsRepository.findScheduleByIdForUser(userId, scheduleId)
      if (!existing) {
        throw notFound('Schedule meeting')
      }

      if (input.subjectId && input.subjectId !== existing.subjectId) {
        const targetSubject = await subjectsRepository.findByIdForUser(userId, input.subjectId)
        if (!targetSubject) {
          throw notFound('Subject')
        }
      }

      const effectiveStart = input.startTime ?? existing.startTime
      const effectiveEnd = input.endTime ?? existing.endTime
      if (effectiveEnd <= effectiveStart) {
        throw badRequest('End time must be later than start time.')
      }

      const updated = await subjectsRepository.updateScheduleForUser(userId, scheduleId, input)
      if (!updated) {
        throw notFound('Schedule meeting')
      }
      return updated
    },

    async deleteSchedule(userId, scheduleId) {
      const deleted = await subjectsRepository.removeScheduleForUser(userId, scheduleId)
      if (!deleted) {
        throw notFound('Schedule meeting')
      }
    },
  }
}
