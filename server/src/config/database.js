import pg from 'pg'
import { env } from './env.js'

const { Pool, types } = pg

// Return DATE columns as 'YYYY-MM-DD' strings instead of local-midnight Date objects,
// and NUMERIC columns as JavaScript numbers (all StudyMate numerics are small decimals).
const PG_DATE_OID = 1082
const PG_NUMERIC_OID = 1700
types.setTypeParser(PG_DATE_OID, (value) => value)
types.setTypeParser(PG_NUMERIC_OID, (value) => (value === null ? null : Number.parseFloat(value)))

// Singleton: this module is evaluated once per process, so every importer shares this pool.
// Repositories receive it through their factories; nothing else may construct a Pool.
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
