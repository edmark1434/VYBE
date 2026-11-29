import { z } from 'zod'
import {
  idParamsSchema,
  isoDateSchema,
  optionalText,
  requireAtLeastOneField,
  requiredText,
  uuidSchema,
} from '../../common/utils/validation.js'

const weightPercentageSchema = z
  .union([z.number(), z.string(), z.null()])
  .transform((value) => {
    if (value === null || value === '') return null
    return Number(value)
  })
  .pipe(
    z
      .number()
      .min(0, 'Weight cannot be negative.')
      .max(100, 'Weight cannot exceed 100%.')
      .nullable(),
  )
  .optional()

const nullableIsoDateSchema = z
  .union([isoDateSchema, z.literal(''), z.null()])
  .transform((value) => (value === '' ? null : value))
  .optional()

export const createAssessmentSchema = z.object({
  subjectId: uuidSchema,
  title: requiredText(80),
  category: optionalText(40),
  weightPercentage: weightPercentageSchema,
})

export const updateAssessmentSchema = requireAtLeastOneField(
  z.object({
    title: requiredText(80).optional(),
    category: optionalText(40),
    weightPercentage: weightPercentageSchema,
  }),
)

export const createScoreSchema = z
  .object({
    title: requiredText(120),
    score: z.coerce.number().min(0, 'Score cannot be negative.').max(999_999),
    totalPoints: z.coerce.number().positive('Total points must be greater than 0.').max(999_999),
    dateReceived: nullableIsoDateSchema,
    remarks: optionalText(500),
  })
  .refine((data) => data.score <= data.totalPoints, {
    message: 'Score cannot exceed total points.',
    path: ['score'],
  })

export const updateScoreSchema = requireAtLeastOneField(
  z.object({
    title: requiredText(120).optional(),
    score: z.coerce.number().min(0, 'Score cannot be negative.').max(999_999).optional(),
    totalPoints: z.coerce
      .number()
      .positive('Total points must be greater than 0.')
      .max(999_999)
      .optional(),
    dateReceived: nullableIsoDateSchema,
    remarks: optionalText(500),
  }),
).refine(
  (data) => {
    if (data.score !== undefined && data.totalPoints !== undefined) {
      return data.score <= data.totalPoints
    }
    return true
  },
  {
    message: 'Score cannot exceed total points.',
    path: ['score'],
  },
)

export const listAssessmentsQuerySchema = z.object({
  subjectId: uuidSchema.optional(),
})

export const assessmentParamsSchema = idParamsSchema('assessmentId')
export const scoreParamsSchema = idParamsSchema('scoreId')
