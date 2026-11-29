import { z } from 'zod'
import {
  dateTimeSchema,
  idParamsSchema,
  optionalText,
  requireAtLeastOneField,
  requiredText,
  uuidSchema,
} from '../../common/utils/validation.js'

const examTypeSchema = z.enum(['quiz', 'midterm', 'final'])

export const createExaminationSchema = z.object({
  subjectId: uuidSchema,
  title: requiredText(120),
  examType: examTypeSchema,
  examDate: dateTimeSchema,
  location: optionalText(120),
  coverage: optionalText(2000),
  notes: optionalText(2000),
})

export const updateExaminationSchema = requireAtLeastOneField(
  z.object({
    subjectId: uuidSchema.optional(),
    title: requiredText(120).optional(),
    examType: examTypeSchema.optional(),
    examDate: dateTimeSchema.optional(),
    location: optionalText(120),
    coverage: optionalText(2000),
    notes: optionalText(2000),
  }),
)

export const listExaminationsQuerySchema = z.object({
  subjectId: uuidSchema.optional(),
  examType: examTypeSchema.optional(),
  timeframe: z.enum(['all', 'upcoming', 'past']).default('all'),
})

export const examinationParamsSchema = idParamsSchema('examinationId')
