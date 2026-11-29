import { Router } from 'express'
import { validateMiddleware } from '../../middleware/validateMiddleware.js'
import {
  assessmentParamsSchema,
  createAssessmentSchema,
  createScoreSchema,
  listAssessmentsQuerySchema,
  scoreParamsSchema,
  updateAssessmentSchema,
  updateScoreSchema,
} from './grades.validation.js'

export function createGradesRouter({ gradesController, authenticate }) {
  const router = Router()

  router.use(authenticate)

  router.get('/summary', gradesController.getSummary)
  router.get(
    '/assessments',
    validateMiddleware(listAssessmentsQuerySchema, 'query'),
    gradesController.listAssessments,
  )
  router.post(
    '/assessments',
    validateMiddleware(createAssessmentSchema),
    gradesController.createAssessment,
  )
  router.patch(
    '/assessments/:assessmentId',
    validateMiddleware(assessmentParamsSchema, 'params'),
    validateMiddleware(updateAssessmentSchema),
    gradesController.updateAssessment,
  )
  router.delete(
    '/assessments/:assessmentId',
    validateMiddleware(assessmentParamsSchema, 'params'),
    gradesController.deleteAssessment,
  )
  router.post(
    '/assessments/:assessmentId/scores',
    validateMiddleware(assessmentParamsSchema, 'params'),
    validateMiddleware(createScoreSchema),
    gradesController.createScore,
  )
  router.patch(
    '/scores/:scoreId',
    validateMiddleware(scoreParamsSchema, 'params'),
    validateMiddleware(updateScoreSchema),
    gradesController.updateScore,
  )
  router.delete(
    '/scores/:scoreId',
    validateMiddleware(scoreParamsSchema, 'params'),
    gradesController.deleteScore,
  )

  return router
}
