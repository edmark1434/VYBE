import { z } from 'zod'
import {
  dateTimeSchema,
  idParamsSchema,
  optionalText,
  requireAtLeastOneField,
  requiredText,
  uuidSchema,
} from '../../common/utils/validation.js'

const prioritySchema = z.enum(['low', 'medium', 'high'])
const statusSchema = z.enum(['pending', 'in_progress', 'completed'])

const submissionUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => value === '' || /^https?:\/\/.+/.test(value),
    'Submission URL must start with http:// or https://.',
  )
  .transform((value) => (value === '' ? null : value))
  .nullable()
  .optional()

const nullableDateTimeSchema = z
  .union([dateTimeSchema, z.literal(''), z.null()])
  .transform((value) => (value === '' ? null : value))
  .optional()

export const createAssignmentSchema = z.object({
  subjectId: uuidSchema,
  title: requiredText(120),
  description: optionalText(2000),
  dueDate: nullableDateTimeSchema,
  priority: prioritySchema.default('medium'),
  status: statusSchema.default('pending'),
  submissionUrl: submissionUrlSchema,
})

export const updateAssignmentSchema = requireAtLeastOneField(
  z.object({
    subjectId: uuidSchema.optional(),
    title: requiredText(120).optional(),
    description: optionalText(2000),
    dueDate: nullableDateTimeSchema,
    priority: prioritySchema.optional(),
    status: statusSchema.optional(),
    submissionUrl: submissionUrlSchema,
  }),
)

export const listAssignmentsQuerySchema = z.object({
  subjectId: uuidSchema.optional(),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
  search: z.string().trim().max(120).optional(),
})

export const assignmentParamsSchema = idParamsSchema('assignmentId')
