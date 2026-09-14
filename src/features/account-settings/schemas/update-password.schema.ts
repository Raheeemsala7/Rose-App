import { z } from 'zod';

/**
 * Password change form validated with `accountSettings.updatePassword.validation.*` messages.
 */
export const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'validation.currentPasswordRequired'),
    newPassword: z
      .string()
      .min(1, 'validation.newPasswordRequired')
      .min(8, 'validation.minLength')
      .regex(/[A-Z]/, 'validation.uppercase')
      .regex(/[a-z]/, 'validation.lowercase')
      .regex(/\d/, 'validation.digit')
      .regex(/[^A-Za-z0-9]/, 'validation.special'),
    confirmPassword: z.string().min(1, 'validation.confirmPasswordRequired'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'validation.mismatch',
    path: ['confirmPassword'],
  });