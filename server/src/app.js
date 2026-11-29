import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { pool as defaultPool } from './config/database.js'
import { env as defaultEnv } from './config/env.js'
import { errorMiddleware, notFoundMiddleware } from './middleware/errorMiddleware.js'
import { createOriginCheck } from './middleware/originMiddleware.js'
import { createApiRouter } from './routes/index.js'

export function createApp({ pool = defaultPool, env = defaultEnv } = {}) {
  const app = express()

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    }),
  )
  app.use(createOriginCheck({ allowedOrigins: [env.CLIENT_URL] }))
  app.use(express.json({ limit: '1mb' }))
  app.use('/api', createApiRouter({ pool, env }))
  app.use(notFoundMiddleware)
  app.use(errorMiddleware)

  return app
}

export const app = createApp()
