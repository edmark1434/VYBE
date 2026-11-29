import { Router } from 'express'
import { validateMiddleware } from '../../middleware/validateMiddleware.js'
import {
  createSubjectSchema,
  subjectParamsSchema,
  updateSubjectSchema,
} from './subjects.validation.js'

export function createSubjectsRouter({ subjectsController, authenticate }) {
  const router = Router()

  router.use(authenticate)

  router.get('/', subjectsController.listSubjects)
  router.post('/', validateMiddleware(createSubjectSchema), subjectsController.createSubject)
  router.get(
    '/:subjectId',
    validateMiddleware(subjectParamsSchema, 'params'),
    subjectsController.getSubject,
  )
  router.patch(
    '/:subjectId',
    validateMiddleware(subjectParamsSchema, 'params'),
    validateMiddleware(updateSubjectSchema),
    subjectsController.updateSubject,
  )
  router.delete(
    '/:subjectId',
    validateMiddleware(subjectParamsSchema, 'params'),
    subjectsController.deleteSubject,
  )

  return router
}
