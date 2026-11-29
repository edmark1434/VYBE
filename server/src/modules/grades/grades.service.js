import { badRequest, notFound } from '../../common/errors/AppError.js'

function roundOneDecimal(value) {
  return Math.round(value * 10) / 10
}

export function calculateAssessmentPercentage(scores) {
  if (!Array.isArray(scores) || scores.length === 0) {
    return null
  }

  const earned = scores.reduce((sum, item) => sum + Number(item.score), 0)
  const possible = scores.reduce((sum, item) => sum + Number(item.totalPoints), 0)

  if (possible <= 0) {
    return null
  }

  return roundOneDecimal((earned / possible) * 100)
}

export function calculateSubjectGrade(assessments) {
  const scoredAssessments = assessments.filter((assessment) => assessment.percentage !== null)
  if (scoredAssessments.length === 0) {
    return null
  }

  const weighted = scoredAssessments.filter(
    (assessment) => assessment.weightPercentage !== null && Number(assessment.weightPercentage) > 0,
  )

  if (weighted.length > 0) {
    const totalWeight = weighted.reduce((sum, item) => sum + Number(item.weightPercentage), 0)
    const weightedSum = weighted.reduce(
      (sum, item) => sum + item.percentage * Number(item.weightPercentage),
      0,
    )
    return roundOneDecimal(weightedSum / totalWeight)
  }

  const simpleSum = scoredAssessments.reduce((sum, item) => sum + item.percentage, 0)
  return roundOneDecimal(simpleSum / scoredAssessments.length)
}

export function calculateOverallAverage(subjectSummaries) {
  const gradedSubjects = subjectSummaries.filter((subject) => subject.computedGrade !== null)
  if (gradedSubjects.length === 0) {
    return null
  }

  const total = gradedSubjects.reduce((sum, subject) => sum + subject.computedGrade, 0)
  return roundOneDecimal(total / gradedSubjects.length)
}

function attachScoresToAssessments(assessments, scores) {
  const scoresByAssessment = new Map()
  for (const score of scores) {
    const list = scoresByAssessment.get(score.assessmentId) ?? []
    list.push({
      ...score,
      percentage: roundOneDecimal((Number(score.score) / Number(score.totalPoints)) * 100),
    })
    scoresByAssessment.set(score.assessmentId, list)
  }

  return assessments.map((assessment) => {
    const assessmentScores = scoresByAssessment.get(assessment.id) ?? []
    return {
      ...assessment,
      scores: assessmentScores,
      percentage: calculateAssessmentPercentage(assessmentScores),
    }
  })
}

export function createGradesService({ gradesRepository }) {
  return {
    async getSummary(userId) {
      const [subjects, assessments, scores] = await Promise.all([
        gradesRepository.listSubjectsByUser(userId),
        gradesRepository.listAssessmentsByUser(userId),
        gradesRepository.listScoresByUser(userId),
      ])

      const hydratedAssessments = attachScoresToAssessments(assessments, scores)
      const assessmentsBySubject = new Map()
      for (const assessment of hydratedAssessments) {
        const list = assessmentsBySubject.get(assessment.subjectId) ?? []
        list.push(assessment)
        assessmentsBySubject.set(assessment.subjectId, list)
      }

      const subjectSummaries = subjects.map((subject) => {
        const subjectAssessments = assessmentsBySubject.get(subject.id) ?? []
        const totalWeight = roundOneDecimal(
          subjectAssessments.reduce((sum, item) => sum + Number(item.weightPercentage || 0), 0),
        )
        return {
          ...subject,
          assessments: subjectAssessments,
          totalWeight,
          computedGrade: calculateSubjectGrade(subjectAssessments),
        }
      })

      const gradedSubjectsCount = subjectSummaries.filter(
        (subject) => subject.computedGrade !== null,
      ).length

      return {
        overallAverage: calculateOverallAverage(subjectSummaries),
        gradedSubjectsCount,
        totalSubjectsCount: subjectSummaries.length,
        subjects: subjectSummaries,
      }
    },

    async listAssessments(userId, { subjectId } = {}) {
      const [assessments, scores] = await Promise.all([
        gradesRepository.listAssessmentsByUser(userId, subjectId),
        gradesRepository.listScoresByUser(userId, subjectId),
      ])

      return attachScoresToAssessments(assessments, scores)
    },

    async createAssessment(userId, input) {
      const assessment = await gradesRepository.createAssessmentForUser(userId, input)
      if (!assessment) {
        throw notFound('Subject')
      }
      return { ...assessment, scores: [], percentage: null }
    },

    async updateAssessment(userId, assessmentId, input) {
      const updated = await gradesRepository.updateAssessmentForUser(userId, assessmentId, input)
      if (!updated) {
        throw notFound('Assessment')
      }
      return updated
    },

    async deleteAssessment(userId, assessmentId) {
      const deleted = await gradesRepository.removeAssessmentForUser(userId, assessmentId)
      if (!deleted) {
        throw notFound('Assessment')
      }
    },

    async createScore(userId, assessmentId, input) {
      const created = await gradesRepository.createScoreForUser(userId, assessmentId, input)
      if (!created) {
        throw notFound('Assessment')
      }
      return {
        ...created,
        percentage: roundOneDecimal((Number(created.score) / Number(created.totalPoints)) * 100),
      }
    },

    async updateScore(userId, scoreId, input) {
      const existing = await gradesRepository.findScoreByIdForUser(userId, scoreId)
      if (!existing) {
        throw notFound('Assessment score')
      }

      const nextScore = input.score !== undefined ? input.score : Number(existing.score)
      const nextTotal =
        input.totalPoints !== undefined ? input.totalPoints : Number(existing.totalPoints)

      if (nextScore > nextTotal) {
        throw badRequest('Score cannot exceed total points.')
      }

      const updated = await gradesRepository.updateScoreForUser(userId, scoreId, input)
      if (!updated) {
        throw notFound('Assessment score')
      }

      return {
        ...updated,
        percentage: roundOneDecimal((Number(updated.score) / Number(updated.totalPoints)) * 100),
      }
    },

    async deleteScore(userId, scoreId) {
      const deleted = await gradesRepository.removeScoreForUser(userId, scoreId)
      if (!deleted) {
        throw notFound('Assessment score')
      }
    },
  }
}
