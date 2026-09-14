import type { useTranslations } from 'next-intl';

/**
 * Resolves a zod schema error message (a translation key) to its localized
 * text using the translations bound beneath the current namespace.
 * Falls back to the raw key when the key is missing.
 */
export function getErrorMessage(
  t: ReturnType<typeof useTranslations>,
  key: string
): string {
  if (!key) return '';
  try {
    return t(key as never);
  } catch {
    return key;
  }
}