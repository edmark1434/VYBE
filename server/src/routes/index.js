import { Router } from 'express'
import { createTransactionRunner } from '../common/utils/transaction.js'
import { createAuthenticate } from '../middleware/authMiddleware.js'
import { createAssignmentsController } from '../modules/assignments/assignments.controller.js'
import { createAssignmentsRepository } from '../modules/assignments/assignments.repository.js'
import { createAssignmentsRouter } from '../modules/assignments/assignments.routes.js'
import { createAssignmentsService } from '../modules/assignments/assignments.service.js'
import { createAuthController } from '../modules/auth/auth.controller.js'
import { createAuthRepository } from '../modules/auth/auth.repository.js'
import { createAuthRouter } from '../modules/auth/auth.routes.js'
import { createAuthService } from '../modules/auth/auth.service.js'
import { createExaminationsController } from '../modules/examinations/examinations.controller.js'
import { createExaminationsRepository } from '../modules/examinations/examinations.repository.js'
import { createExaminationsRouter } from '../modules/examinations/examinations.routes.js'
import { createExaminationsService } from '../modules/examinations/examinations.service.js'
import { createFocusController } from '../modules/focus/focus.controller.js'
import { createFocusRepository } from '../modules/focus/focus.repository.js'
import { createFocusRouter } from '../modules/focus/focus.routes.js'
import { createFocusService } from '../modules/focus/focus.service.js'
import { createGradesController } from '../modules/grades/grades.controller.js'
import { createGradesRepository } from '../modules/grades/grades.repository.js'
import { createGradesRouter } from '../modules/grades/grades.routes.js'
import { createGradesService } from '../modules/grades/grades.service.js'
import { createSchedulesRouter } from '../modules/schedules/schedules.routes.js'
import { createSubjectsController } from '../modules/subjects/subjects.controller.js'
import { createSubjectsRepository } from '../modules/subjects/subjects.repository.js'
import { createSubjectsRouter } from '../modules/subjects/subjects.routes.js'
import { createSubjectsService } from '../modules/subjects/subjects.service.js'

/**
 * Composes every feature module once using dependency-injected factories
 * backed by the shared PostgreSQL pool.
 */
export function createApiRouter({ pool, env }) {
  const router = Router()
  const runInTransaction = createTransactionRunner(pool)

  const authRepository = createAuthRepository(pool)
  const authService = createAuthService({
    authRepository,
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN,
    bcryptRounds: env.NODE_ENV === 'test' ? 4 : 12,
  })
  const authController = createAuthController({
    authService,
    isProduction: env.NODE_ENV === 'production',
  })
  const authenticate = createAuthenticate({
    verifyAccessToken: authService.verifyAccessToken,
  })

  const subjectsRepository = createSubjectsRepository(pool)
  const subjectsService = createSubjectsService({ subjectsRepository, runInTransaction })
  const subjectsController = createSubjectsController({ subjectsService })

  const assignmentsRepository = createAssignmentsRepository(pool)
  const assignmentsService = createAssignmentsService({ assignmentsRepository })
  const assignmentsController = createAssignmentsController({ assignmentsService })

  const examinationsRepository = createExaminationsRepository(pool)
  const examinationsService = createExaminationsService({ examinationsRepository })
  const examinationsController = createExaminationsController({ examinationsService })

  const focusRepository = createFocusRepository(pool)
  const focusService = createFocusService({ focusRepository, runInTransaction })
  const focusController = createFocusController({ focusService })

  const gradesRepository = createGradesRepository(pool)
  const gradesService = createGradesService({ gradesRepository })
  const gradesController = createGradesController({ gradesService })

  router.get('/health', (_req, res) => {
    res.status(200).json({
      data: {
        status: 'ok',
      },
    })
  })

  router.use('/auth', createAuthRouter({ authController, authenticate }))
  router.use('/subjects', createSubjectsRouter({ subjectsController, authenticate }))
  router.use('/schedules', createSchedulesRouter({ subjectsController, authenticate }))
  router.use('/assignments', createAssignmentsRouter({ assignmentsController, authenticate }))
  router.use('/examinations', createExaminationsRouter({ examinationsController, authenticate }))
  router.use('/focus', createFocusRouter({ focusController, authenticate }))
  router.use('/grades', createGradesRouter({ gradesController, authenticate }))

  return router
}
