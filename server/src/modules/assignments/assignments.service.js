import { notFound } from '../../common/errors/AppError.js'

export function createAssignmentsService({ assignmentsRepository }) {
  return {
    async listAssignments(userId, filters) {
      return assignmentsRepository.listByUser(userId, filters)
    },

    async getAssignment(userId, assignmentId) {
      const assignment = await assignmentsRepository.findByIdForUser(userId, assignmentId)
      if (!assignment) {
        throw notFound('Assignment')
      }
      return assignment
    },

    async createAssignment(userId, input) {
      const ownsSubject = await assignmentsRepository.subjectOwnedByUser(userId, input.subjectId)
      if (!ownsSubject) {
        throw notFound('Subject')
      }

      const completedAt = input.status === 'completed' ? new Date().toISOString() : null
      return assignmentsRepository.create(userId, { ...input, completedAt })
    },

    async updateAssignment(userId, assignmentId, input) {
      const existing = await assignmentsRepository.findByIdForUser(userId, assignmentId)
      if (!existing) {
        throw notFound('Assignment')
      }

      if (input.subjectId && input.subjectId !== existing.subjectId) {
        const ownsSubject = await assignmentsRepository.subjectOwnedByUser(userId, input.subjectId)
        if (!ownsSubject) {
          throw notFound('Subject')
        }
      }

      const updates = { ...input }
      if (input.status !== undefined) {
        if (input.status === 'completed') {
          updates.completedAt = existing.completedAt ?? new Date().toISOString()
        } else {
          updates.completedAt = null
        }
      }

      const updated = await assignmentsRepository.update(userId, assignmentId, updates)
      if (!updated) {
        throw notFound('Assignment')
      }
      return updated
    },

    async deleteAssignment(userId, assignmentId) {
      const deleted = await assignmentsRepository.remove(userId, assignmentId)
      if (!deleted) {
        throw notFound('Assignment')
      }
    },
  }
}
