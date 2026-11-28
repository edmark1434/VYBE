import { createServer } from 'node:http'
import { app } from './app.js'
import { closePool } from './config/database.js'
import { env } from './config/env.js'

const server = createServer(app)

server.listen(env.PORT, () => {
  console.info(`StudyMate API listening on port ${env.PORT}`)
})

let isShuttingDown = false

async function shutdown(signal) {
  if (isShuttingDown) {
    return
  }

  isShuttingDown = true
  console.info(`${signal} received; closing the HTTP server and PostgreSQL pool.`)

  try {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
    await closePool()
  } catch (error) {
    console.error('Graceful shutdown failed:', error)
    process.exitCode = 1
  }
}

process.once('SIGINT', () => void shutdown('SIGINT'))
process.once('SIGTERM', () => void shutdown('SIGTERM'))
