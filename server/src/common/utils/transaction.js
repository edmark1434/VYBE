/**
 * Creates a function that runs `work(client)` inside a single PostgreSQL transaction
 * using a client checked out from the shared pool. The transaction commits when the
 * work resolves and rolls back when it throws; the client is always released.
 */
export function createTransactionRunner(pool) {
  return async function runInTransaction(work) {
    const client = await pool.connect()

    try {
      await client.query('BEGIN')
      const result = await work(client)
      await client.query('COMMIT')
      return result
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
}
