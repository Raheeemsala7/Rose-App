import { z } from 'zod/v4';

/**
 * Shared form shape used by the create/edit forms in the admin panel.
 * Validation messages reference i18n keys under `dashboard.categories.*`.
 */
export const categoryFormSchema = z.object({
  title: z.string().trim().min(2, 'titleTooShort'),
  image: z.string().optional(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

/**
 * Client-side file validation for the category image upload control.
 */
export const categoryImageFileSchema = z.object({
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
export const createCategorySchema = z.object({
  title: z.string().trim().min(2, 'titleTooShort'),
  image: z.string().min(1, 'imageRequired'),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

/**
 * Server-side validation. Image is optional on update (keep the existing one).
 */
export const updateCategorySchema = z.object({
  title: z.string().trim().min(2, 'titleTooShort'),
  image: z.string().optional(),
});

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;