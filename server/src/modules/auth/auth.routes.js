import { Router } from 'express'
import { validateMiddleware } from '../../middleware/validateMiddleware.js'
import {
  loginSchema,
  registerSchema,
  updatePasswordSchema,
  updateProfileSchema,
} from './auth.validation.js'

export function createAuthRouter({ authController, authenticate }) {
  const router = Router()

  router.post('/register', validateMiddleware(registerSchema), authController.register)
  router.post('/login', validateMiddleware(loginSchema), authController.login)
  router.post('/logout', authController.logout)

  router.get('/me', authenticate, authController.getMe)
  router.patch('/me', authenticate, validateMiddleware(updateProfileSchema), authController.updateMe)
  router.patch(
    '/password',
    authenticate,
    validateMiddleware(updatePasswordSchema),
    authController.updatePassword,
  )
  router.delete('/me', authenticate, authController.deleteMe)

  return router
}
