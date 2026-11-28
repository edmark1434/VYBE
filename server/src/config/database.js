import pg from 'pg'
import { env } from './env.js'

const { Pool } = pg

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.NODE_ENV === 'production' ? 20 : 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
})

pool.on('error', (error) => {
  console.error('Unexpected error from an idle PostgreSQL client:', error)
})

let shutdownPromise

export function closePool() {
  if (!shutdownPromise) {
    shutdownPromise = pool.end()
  }

  return shutdownPromise
}
