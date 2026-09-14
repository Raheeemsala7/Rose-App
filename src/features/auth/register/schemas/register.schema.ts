import { z } from 'zod';

/**
 * Register form used by all four registration steps.
 * Error messages are next-intl translation keys resolved under the
 * `auth.register` namespace (see `getErrorMessage`).
 */
export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, 'validation.firstName-required')
      .min(2, 'validation.firstName-min'),
    lastName: z
      .string()
      .trim()
      .min(1, 'validation.lastName-required')
      .min(2, 'validation.lastName-min'),
    username: z
      .string()
      .trim()
      .min(1, 'validation.username-required')
      .min(2, 'validation.username-min'),
    email: z
      .string()
      .trim()
      .min(1, 'validation.email-required')
      .email('validation.email-invalid'),
    phone: z
      .string()
      .trim()
      .min(1, 'validation.phone-required')
      .regex(/^\+[1-9]\d{7,14}$/, 'validation.phone-invalid'),
    otp: z
      .string()
      .trim()
      .min(1, 'validation.otp-required')
      .length(6, 'validation.otp-invalid'),
    gender: z.enum(['MALE', 'FEMALE'], { error: 'validation.gender-required' }),
    password: z
      .string()
      .min(1, 'validation.password-required')
      .min(8, 'validation.password-minLength')
      .regex(/[A-Z]/, 'validation.password-uppercase')
      .regex(/[a-z]/, 'validation.password-lowercase')
      .regex(/\d/, 'validation.password-digit')
      .regex(/[^A-Za-z0-9]/, 'validation.password-special'),
    confirmPassword: z.string().min(1, 'validation.confirmPassword-required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'validation.confirmPassword-mismatch',
    path: ['confirmPassword'],
  });

/**
 * Payload accepted by the `/auth/register` endpoint (OTP is verified
 * beforehand and is not part of the final registration).
 */
export const registerPayloadSchema = z.object({
  username: z.string().trim().min(1),
  email: z.string().trim().email(),
  password: z.string().min(8),
  confirmPassword: z.string().min(1),
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  gender: z.enum(['MALE', 'FEMALE']),
  phone: z.string().trim().min(1),
});