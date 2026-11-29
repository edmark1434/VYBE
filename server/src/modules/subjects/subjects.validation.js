import { z } from 'zod'
import {
  idParamsSchema,
  optionalText,
  requireAtLeastOneField,
  requiredText,
  timeOfDaySchema,
  uuidSchema,
} from '../../common/utils/validation.js'

const ALLOWED_COLORS = [
  'pink',
  'yellow',
  'teal',
  'periwinkle',
  'coral',
  'aqua',
  'blue',
  'mint',
  'lilac',
]

export const scheduleEntrySchema = z
  .object({
    dayOfWeek: z.coerce.number().int().min(1).max(7),
    startTime: timeOfDaySchema,
    endTime: timeOfDaySchema,
    room: optionalText(80),
  })
  .refine((entry) => entry.endTime > entry.startTime, {
    message: 'End time must be later than start time.',
    path: ['endTime'],
  })

const unitsSchema = z
  .union([z.number(), z.string(), z.null()])
  .transform((value) => {
    if (value === null || value === '') return null
    return Number(value)
  })
  .pipe(
    z
      .number()
      .positive('Units must be greater than 0.')
      .max(30, 'Units cannot exceed 30.')
      .nullable(),
  )
  .optional()

export const createSubjectSchema = z.object({
  subjectName: requiredText(120),
  subjectCode: requiredText(30),
  units: unitsSchema,
  instructor: optionalText(120),
  room: optionalText(80),
  semester: requiredText(40),
  academicYear: requiredText(20),
  color: z.enum(ALLOWED_COLORS).default('yellow'),
  schedules: z.array(scheduleEntrySchema).max(21).optional().default([]),
})

export const updateSubjectSchema = requireAtLeastOneField(
  z.object({
    subjectName: requiredText(120).optional(),
    subjectCode: requiredText(30).optional(),
    units: unitsSchema,
    instructor: optionalText(120),
    room: optionalText(80),
    semester: requiredText(40).optional(),
    academicYear: requiredText(20).optional(),
    color: z.enum(ALLOWED_COLORS).optional(),
    schedules: z.array(scheduleEntrySchema).max(21).optional(),
  }),
)

export const createScheduleSchema = z
  .object({
    subjectId: uuidSchema,
    dayOfWeek: z.coerce.number().int().min(1).max(7),
    startTime: timeOfDaySchema,
    endTime: timeOfDaySchema,
    room: optionalText(80),
  })
  .refine((entry) => entry.endTime > entry.startTime, {
    message: 'End time must be later than start time.',
    path: ['endTime'],
  })

export const updateScheduleSchema = requireAtLeastOneField(
  z.object({
    subjectId: uuidSchema.optional(),
    dayOfWeek: z.coerce.number().int().min(1).max(7).optional(),
    startTime: timeOfDaySchema.optional(),
    endTime: timeOfDaySchema.optional(),
    room: optionalText(80),
  }),
).refine(
  (entry) => {
    if (entry.startTime !== undefined && entry.endTime !== undefined) {
      return entry.endTime > entry.startTime
    }
    return true
  },
  {
    message: 'End time must be later than start time.',
    path: ['endTime'],
  },
)

export const subjectParamsSchema = idParamsSchema('subjectId')
export const scheduleParamsSchema = idParamsSchema('scheduleId')
