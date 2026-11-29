import { z } from 'zod'
import {
  idParamsSchema,
  timeZoneSchema,
  uuidSchema,
} from '../../common/utils/validation.js'

const sessionTypeSchema = z.enum(['focus', 'short_break', 'long_break'])
const sessionStatusSchema = z.enum(['completed', 'interrupted'])

const nullableUuidSchema = z
  .union([uuidSchema, z.literal(''), z.null()])
  .transform((value) => (value === '' ? null : value))
  .optional()

export const startFocusSessionSchema = z.object({
  subjectId: nullableUuidSchema,
  assignmentId: nullableUuidSchema,
  sessionType: sessionTypeSchema.default('focus'),
  durationMinutes: z.coerce.number().int().min(1).max(240),
})

export const finishFocusSessionSchema = z.object({
  status: sessionStatusSchema,
  actualDurationMinutes: z.coerce.number().int().min(0).max(1440).optional(),
})

export const focusSummaryQuerySchema = z.object({
  timeZone: timeZoneSchema.default('UTC'),
  limit: z.coerce.number().int().min(1).max(50).default(10),
})

export const focusSessionsQuerySchema = z.object({
  subjectId: uuidSchema.optional(),
  sessionType: sessionTypeSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const focusSessionParamsSchema = idParamsSchema('sessionId')
