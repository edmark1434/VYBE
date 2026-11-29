import { Router } from 'express'
import { validateMiddleware } from '../../middleware/validateMiddleware.js'
import {
  createScheduleSchema,
  scheduleParamsSchema,
  updateScheduleSchema,
} from '../subjects/subjects.validation.js'

export function createSchedulesRouter({ subjectsController, authenticate }) {
  const router = Router()

  router.use(authenticate)

  router.get('/', subjectsController.listSchedules)
  router.post('/', validateMiddleware(createScheduleSchema), subjectsController.createSchedule)
  router.patch(
    '/:scheduleId',
    validateMiddleware(scheduleParamsSchema, 'params'),
    validateMiddleware(updateScheduleSchema),
    subjectsController.updateSchedule,
  )
  router.delete(
    '/:scheduleId',
    validateMiddleware(scheduleParamsSchema, 'params'),
    subjectsController.deleteSchedule,
  )

  return router
}
