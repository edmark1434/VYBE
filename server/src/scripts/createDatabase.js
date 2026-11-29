import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import pg from 'pg'

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })

const { Client } = pg

function quoteIdentifier(identifier) {
  return `"${identifier.replaceAll('"', '""')}"`
}

function parseDatabaseUrl(rawUrl) {
  if (!rawUrl) {
    throw new Error('DATABASE_URL is not set. Copy server/.env.example to server/.env and configure DATABASE_URL.')
  }

  let parsed
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error('DATABASE_URL is not a valid URL.')
  }

  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
    throw new Error('DATABASE_URL must use the postgres:// or postgresql:// protocol.')
  }

  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''))
  if (!databaseName || databaseName.includes('\0') || databaseName.length > 63) {
    throw new Error('DATABASE_URL must specify a valid PostgreSQL database name.')
  }

  const maintenanceUrl = new URL(parsed.toString())
  maintenanceUrl.pathname = '/postgres'

  return {
    databaseName,
    maintenanceConnectionString: maintenanceUrl.toString(),
  }
}

async function createDatabase() {
  const { databaseName, maintenanceConnectionString } = parseDatabaseUrl(process.env.DATABASE_URL)
  const client = new Client({ connectionString: maintenanceConnectionString })

  await client.connect()

  try {
    const existing = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [databaseName],
    )

    if (existing.rowCount > 0) {
      console.info(`Database "${databaseName}" already exists.`)
      return
    }

    await client.query(`CREATE DATABASE ${quoteIdentifier(databaseName)}`)
    console.info(`Database "${databaseName}" created successfully.`)
  } finally {
    await client.end()
  }
}

try {
  await createDatabase()
} catch (error) {
  console.error('Failed to create database:', error.message)
  process.exitCode = 1
}
