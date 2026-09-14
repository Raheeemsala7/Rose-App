import { z } from 'zod';

const PHONE_REGEX = /^\+[1-9]\d{7,14}$/;

/**
 * Profile form validated with `accountSettings.profile.validation.*` messages.
 */
export const profileFormSchema = z.object({
  photo: z.string().optional(),
  firstName: z.string().trim().min(1, 'validation.firstName-required'),
  lastName: z.string().trim().min(1, 'validation.lastName-required'),
  phone: z
    .string()
    .trim()
    .min(1, 'validation.phone-required')
    .regex(PHONE_REGEX, 'validation.phone-invalid'),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

/**
 * Client-side file validation for the photo upload control.
 */
export const photoFileSchema = z.object({
  photo: z
    .union([
      z.string(),
      z
        .file()
        .min(1, 'validation.photo-required')
        .max(5 * 1024 * 1024, 'validation.photo-too-large')
        .mime(['image/jpeg', 'image/png', 'image/gif', 'image/webp'], 'validation.photo-invalid-type'),
    ])
    .optional(),
});