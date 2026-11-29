import { badRequest, conflict, notFound } from '../../common/errors/AppError.js'

export function createFocusService({ focusRepository, runInTransaction }) {
  return {
    async startSession(userId, input) {
      let subjectId = input.subjectId ?? null
      const assignmentId = input.assignmentId ?? null

      if (subjectId) {
        const subject = await focusRepository.findSubjectOwnedByUser(userId, subjectId)
        if (!subject) {
          throw notFound('Subject')
        }
      }

      if (assignmentId) {
        const assignment = await focusRepository.findAssignmentOwnedByUser(userId, assignmentId)
        if (!assignment) {
          throw notFound('Assignment')
        }
        if (subjectId && assignment.subjectId !== subjectId) {
          throw badRequest('The selected assignment does not belong to the selected subject.')
        }
        if (!subjectId) {
          subjectId = assignment.subjectId
        }
      }

      return runInTransaction(async (client) => {
        await focusRepository.interruptActiveByUser(userId, client)
        return focusRepository.createActive(
          userId,
          {
            subjectId,
            assignmentId,
            sessionType: input.sessionType,
            durationMinutes: input.durationMinutes,
          },
          client,
        )
      })
    },

    async finishSession(userId, sessionId, input) {
      const existing = await focusRepository.findByIdForUser(userId, sessionId)
      if (!existing) {
        throw notFound('Study session')
      }
      if (existing.endedAt !== null) {
        throw conflict('This study session has already ended.')
      }

      const now = new Date()
      const startedAt = new Date(existing.startedAt)
      const elapsedMinutes = Math.min(
        1440,
        Math.max(0, Math.round((now.getTime() - startedAt.getTime()) / 60_000)),
      )
      const actualDurationMinutes =
        input.actualDurationMinutes !== undefined
          ? input.actualDurationMinutes
          : input.status === 'completed'
            ? existing.durationMinutes
            : elapsedMinutes

      const finished = await focusRepository.finishByIdForUser(userId, sessionId, {
        status: input.status,
        actualDurationMinutes,
        endedAt: now.toISOString(),
      })

      if (!finished) {
        throw conflict('This study session has already ended.')
      }

      return finished
    },

    async listSessions(userId, filters) {
      return focusRepository.listSessionsByUser(userId, filters)
    },

    async getSummary(userId, { timeZone = 'UTC', limit = 10 } = {}) {
      const [totals, activeSession, recentSessions] = await Promise.all([
        focusRepository.getTodayTotalsAndGoal(userId, timeZone),
        focusRepository.findActiveByUser(userId),
        focusRepository.listSessionsByUser(userId, { sessionType: 'focus', limit }),
      ])

      if (!totals) {
        throw notFound('User')
      }

      return {
        completedSessions: totals.completedSessions,
        focusedMinutes: totals.focusedMinutes,
        dailyFocusGoalMinutes: totals.dailyFocusGoalMinutes,
        activeSession,
        recentSessions,
      }
    },
  }
}
