import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorMiddleware, notFoundMiddleware } from './middleware/errorMiddleware.js'
import { apiRouter } from './routes/index.js'

export const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(cors({ origin: env.CLIENT_URL }))
app.use(express.json({ limit: '1mb' }))
app.use('/api', apiRouter)
app.use(notFoundMiddleware)
app.use(errorMiddleware)
