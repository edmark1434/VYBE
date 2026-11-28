import { readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { closePool, pool } from '../config/database.js'

const migrationsDirectory = fileURLToPath(new URL('../../migrations/', import.meta.url))

async function showMigrationStatus() {
  const migrationFiles = await readdir(migrationsDirectory, { withFileTypes: true })
  const availableMigrations = migrationFiles
    .filter((entry) => entry.isFile() && entry.name.endsWith('.js'))
    .map((entry) => entry.name.slice(0, -3))
    .sort()

  const tableResult = await pool.query("SELECT to_regclass('public.pgmigrations') AS table_name")
  const appliedMigrations =
    tableResult.rows[0].table_name === null
      ? []
      : (await pool.query('SELECT name, run_on FROM public.pgmigrations ORDER BY run_on, name')).rows
  const appliedByName = new Map(
    appliedMigrations.map((migration) => [migration.name, migration.run_on]),
  )
  const availableNames = new Set(availableMigrations)
  const statuses = [
    ...availableMigrations.map((name) => ({
      status: appliedByName.has(name) ? 'applied' : 'pending',
      migration: name,
      runOn: appliedByName.get(name) ?? '',
    })),
    ...appliedMigrations
      .filter((migration) => !availableNames.has(migration.name))
      .map((migration) => ({
        status: 'missing',
        migration: migration.name,
        runOn: migration.run_on,
      })),
  ]

  if (statuses.length === 0) {
    console.info('No migrations found.')
    return
  }

  console.table(statuses)
}

try {
  await showMigrationStatus()
} catch (error) {
  console.error('Unable to read migration status:', error)
  process.exitCode = 1
} finally {
  await closePool()
}
