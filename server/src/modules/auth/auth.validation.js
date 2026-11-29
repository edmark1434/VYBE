import { z } from 'zod'
import {
  dailyFocusGoalSchema,
  emailSchema,
  requireAtLeastOneField,
  requiredText,
} from '../../common/utils/validation.js'

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long.')
  .max(128, 'Password must be 128 characters or fewer.')

const avatarUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => value === '' || /^https?:\/\/.+/.test(value),
    'Avatar URL must start with http:// or https://.',
  )
  .transform((value) => (value === '' ? null : value))
  .nullable()
  .optional()

export const registerSchema = z.object({
  fullName: requiredText(100),
  email: emailSchema,
  password: passwordSchema,
  dailyFocusGoalMinutes: dailyFocusGoalSchema.optional().default(150),
})

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.').max(128),
})

export const updateProfileSchema = requireAtLeastOneField(
  z.object({
    fullName: requiredText(100).optional(),
    email: emailSchema.optional(),
    avatarUrl: avatarUrlSchema,
    dailyFocusGoalMinutes: dailyFocusGoalSchema.optional(),
  }),
)

export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.').max(128),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from your current password.',
    path: ['newPassword'],
  })
