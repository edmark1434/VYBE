import { z } from 'zod'

export const uuidSchema = z.uuid({ message: 'Must be a valid UUID.' })

/** Builds a params schema such as `{ subjectId: uuid }` for route parameters. */
export function idParamsSchema(...names) {
  return z.object(Object.fromEntries(names.map((name) => [name, uuidSchema])))
}

/**
 * Optional free-text field: trims whitespace, converts an empty string to null, and keeps
 * `undefined` so PATCH requests can distinguish "not provided" from "cleared".
 */
export function optionalText(maxLength) {
  return z
    .string()
    .trim()
    .max(maxLength)
    .transform((value) => (value === '' ? null : value))
    .nullable()
    .optional()
}

export function requiredText(maxLength) {
  return z.string().trim().min(1, 'This field is required.').max(maxLength)
}

/** Accepts HH:MM or HH:MM:SS (24-hour) and normalizes to HH:MM. */
export const timeOfDaySchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'Must be a time in HH:MM format.')
  .transform((value) => value.slice(0, 5))

/** ISO 8601 date-time with an explicit offset or Z, e.g. 2026-12-01T09:00:00+08:00. */
export const dateTimeSchema = z.iso.datetime({ offset: true, message: 'Must be an ISO 8601 date-time with a timezone.' })

export const isoDateSchema = z.iso.date({ message: 'Must be a date in YYYY-MM-DD format.' })

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: 'Enter a valid email address.' }).max(254))

export const dailyFocusGoalSchema = z.coerce
  .number()
  .int('Daily goal must be a whole number of minutes.')
  .min(1, 'Daily goal must be at least 1 minute.')
  .max(1440, 'Daily goal cannot exceed 24 hours.')

/** Requires at least one property in a PATCH body. */
export function requireAtLeastOneField(schema) {
  return schema.refine((value) => Object.values(value).some((field) => field !== undefined), {
    message: 'Provide at least one field to update.',
  })
}

/** IANA timezone name validated with the runtime's Intl database, e.g. Asia/Manila. */
export const timeZoneSchema = z
  .string()
  .max(64)
  .refine((value) => {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: value })
      return true
    } catch {
      return false
    }
  }, 'Must be a valid IANA timezone.')
