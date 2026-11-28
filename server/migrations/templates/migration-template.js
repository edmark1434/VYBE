export const up = async (pgm) => {
  pgm.sql(`
    -- Add forward schema changes here.
  `)
}

export const down = async (pgm) => {
  pgm.sql(`
    -- Add the corresponding rollback here.
  `)
}
