import { notFound } from '../../common/errors/AppError.js'

/**
 * Classifies an examination as upcoming or past purely from its scheduled timestamp,
 * without adding a non-dictionary status column to the examinations table.
 */
export function classifyExaminationPhase(examDate, now = new Date()) {
  return new Date(examDate).getTime() >= now.getTime() ? 'upcoming' : 'past'
}

function withPhase(examination, now = new Date()) {
  return {
    ...examination,
    phase: classifyExaminationPhase(examination.examDate, now),
  }
}

export function createExaminationsService({ examinationsRepository }) {
  return {
    async listExaminations(userId, filters) {
      const examinations = await examinationsRepository.listByUser(userId, filters)
      const now = new Date()
      return examinations.map((examination) => withPhase(examination, now))
    },

    async getExamination(userId, examinationId) {
      const examination = await examinationsRepository.findByIdForUser(userId, examinationId)
      if (!examination) {
        throw notFound('Examination')
      }
      return withPhase(examination)
    },

    async createExamination(userId, input) {
      const ownsSubject = await examinationsRepository.subjectOwnedByUser(userId, input.subjectId)
      if (!ownsSubject) {
        throw notFound('Subject')
      }

      const created = await examinationsRepository.create(userId, input)
      return withPhase(created)
    },

    async updateExamination(userId, examinationId, input) {
      const existing = await examinationsRepository.findByIdForUser(userId, examinationId)
      if (!existing) {
        throw notFound('Examination')
      }

      if (input.subjectId && input.subjectId !== existing.subjectId) {
        const ownsSubject = await examinationsRepository.subjectOwnedByUser(userId, input.subjectId)
        if (!ownsSubject) {
          throw notFound('Subject')
        }
      }

      const updated = await examinationsRepository.update(userId, examinationId, input)
      if (!updated) {
        throw notFound('Examination')
      }
      return withPhase(updated)
    },

    async deleteExamination(userId, examinationId) {
      const deleted = await examinationsRepository.remove(userId, examinationId)
      if (!deleted) {
        throw notFound('Examination')
      }
    },
  }
}
