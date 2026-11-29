import { Router } from 'express'
import { validateMiddleware } from '../../middleware/validateMiddleware.js'
import {
  assignmentParamsSchema,
  createAssignmentSchema,
  listAssignmentsQuerySchema,
  updateAssignmentSchema,
} from './assignments.validation.js'

export function createAssignmentsRouter({ assignmentsController, authenticate }) {
  const router = Router()

  router.use(authenticate)

  router.get(
    '/',
    validateMiddleware(listAssignmentsQuerySchema, 'query'),
    assignmentsController.listAssignments,
  )
  router.post(
    '/',
    validateMiddleware(createAssignmentSchema),
    assignmentsController.createAssignment,
  )
  router.get(
    '/:assignmentId',
    validateMiddleware(assignmentParamsSchema, 'params'),
    assignmentsController.getAssignment,
  )
  router.patch(
    '/:assignmentId',
    validateMiddleware(assignmentParamsSchema, 'params'),
    validateMiddleware(updateAssignmentSchema),
    assignmentsController.updateAssignment,
  )
  router.delete(
    '/:assignmentId',
    validateMiddleware(assignmentParamsSchema, 'params'),
    assignmentsController.deleteAssignment,
  )

  return router
}
