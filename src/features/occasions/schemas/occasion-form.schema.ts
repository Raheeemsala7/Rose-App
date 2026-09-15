import { z } from 'zod/v4';

/**
 * Shared form shape used by the create/edit forms in the admin panel.
 * Validation messages reference i18n keys under `dashboard.occasions.*`.
 */
export const occasionFormSchema = z.object({
  title: z.string().trim().min(2, 'titleTooShort'),
  image: z.string().optional(),
});

export type OccasionFormValues = z.infer<typeof occasionFormSchema>;

/**
 * Client-side file validation for the occasion image upload control.
 */
export const occasionImageFileSchema = z.object({
  file: z
    .union([
      z.string(),
      z
        .file()
        .max(5 * 1024 * 1024, 'imageTooLarge')
        .mime(
          ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
          'imageInvalidType'
        ),
    ])
    .optional(),
});

/**
 * Server-side validation. Image is required on create.
 */
export const createOccasionSchema = z.object({
  title: z.string().trim().min(2, 'titleTooShort'),
  image: z.string().min(1, 'imageRequired'),
});

export type CreateOccasionInput = z.infer<typeof createOccasionSchema>;

/**
 * Server-side validation. Image is optional on update (keep the existing one).
 */
export const updateOccasionSchema = z.object({
  title: z.string().trim().min(2, 'titleTooShort'),
  image: z.string().optional(),
});

export type UpdateOccasionInput = z.infer<typeof updateOccasionSchema>;