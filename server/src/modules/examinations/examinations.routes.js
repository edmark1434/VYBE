import { Router } from 'express'
import { validateMiddleware } from '../../middleware/validateMiddleware.js'
import {
  createExaminationSchema,
  examinationParamsSchema,
  listExaminationsQuerySchema,
  updateExaminationSchema,
} from './examinations.validation.js'

export function createExaminationsRouter({ examinationsController, authenticate }) {
  const router = Router()

  router.use(authenticate)

  router.get(
    '/',
    validateMiddleware(listExaminationsQuerySchema, 'query'),
    examinationsController.listExaminations,
  )
  router.post(
    '/',
    validateMiddleware(createExaminationSchema),
    examinationsController.createExamination,
  )
  router.get(
    '/:examinationId',
    validateMiddleware(examinationParamsSchema, 'params'),
    examinationsController.getExamination,
  )
  router.patch(
    '/:examinationId',
    validateMiddleware(examinationParamsSchema, 'params'),
    validateMiddleware(updateExaminationSchema),
    examinationsController.updateExamination,
  )
  router.delete(
    '/:examinationId',
    validateMiddleware(examinationParamsSchema, 'params'),
    examinationsController.deleteExamination,
  )

  return router
}
