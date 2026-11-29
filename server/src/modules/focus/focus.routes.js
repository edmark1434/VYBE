import { Router } from 'express'
import { validateMiddleware } from '../../middleware/validateMiddleware.js'
import {
  finishFocusSessionSchema,
  focusSessionParamsSchema,
  focusSessionsQuerySchema,
  focusSummaryQuerySchema,
  startFocusSessionSchema,
} from './focus.validation.js'

export function createFocusRouter({ focusController, authenticate }) {
  const router = Router()

  router.use(authenticate)

  router.get(
    '/summary',
    validateMiddleware(focusSummaryQuerySchema, 'query'),
    focusController.getSummary,
  )
  router.get(
    '/sessions',
    validateMiddleware(focusSessionsQuerySchema, 'query'),
    focusController.listSessions,
  )
  router.post(
    '/sessions',
    validateMiddleware(startFocusSessionSchema),
    focusController.startSession,
  )
  router.patch(
    '/sessions/:sessionId',
    validateMiddleware(focusSessionParamsSchema, 'params'),
    validateMiddleware(finishFocusSessionSchema),
    focusController.finishSession,
  )

  return router
}
