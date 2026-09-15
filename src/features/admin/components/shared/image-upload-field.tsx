'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import { toast } from 'sonner';
import { CloudUpload, ExternalLink, Image as ImageIcon, Loader2 } from 'lucide-react';
import useUploadPhoto from '@/src/features/account-settings/hooks/use-upload-photo';
import type { AdminEntityName } from './entity-config';
import { cn } from '@/src/shared/lib/utils';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import { buttonVariants } from '@/src/shared/components/ui/button';
import { categoryImageFileSchema } from '@/src/features/categories/schemas/category-form.schema';
import { occasionImageFileSchema } from '@/src/features/occasions/schemas/occasion-form.schema';

interface ImageUploadFieldProps {
  entity: AdminEntityName;
  readOnly?: boolean;
}

interface EntityFormValues {
  title: string;
  image?: string;
}

const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/gif,image/webp';

/**
 * Form-connected image picker for the category/occasion forms. Uploads the
 * selected file through the `/api/upload` route handler and writes the
 * returned URL into the react-hook-form `image` field.
 */
export function ImageUploadField({ entity, readOnly = false }: ImageUploadFieldProps) {
  const t = useTranslations(entity === 'categories' ? 'dashboard.categories' : 'dashboard.occasions');
  const tc = useTranslations('dashboard.common');
  const { watch, setValue } = useFormContext<EntityFormValues>();
  const { uploadPhotoAction, isPending } = useUploadPhoto();

  const inputId = useId();
  const imageValue = watch('image');

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const lastPreviewUrl = useRef<string | null>(null);

  // Revoke the temporary object URL on unmount without re-running on renders.
  useEffect(() => {
    return () => {
      if (lastPreviewUrl.current) URL.revokeObjectURL(lastPreviewUrl.current);
    };
  }, []);

  const imageSchema = entity === 'categories' ? categoryImageFileSchema : occasionImageFileSchema;

  const resolveImage = (value?: string) =>
    value && (value.startsWith('/') || value.startsWith('http')) ? value : null;

  const resolvedSrc = previewUrl ?? resolveImage(imageValue);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset so the same file can be re-selected.
    event.target.value = '';
    if (!file || readOnly) return;

    const parsed = imageSchema.safeParse({ file });
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message;
      if (message) toast.error(getErrorMessage(t, message));
      return;
    }

    const localPreview = URL.createObjectURL(file);
    if (lastPreviewUrl.current) URL.revokeObjectURL(lastPreviewUrl.current);
    lastPreviewUrl.current = localPreview;
    setPreviewUrl(localPreview);

    try {
      const response = await uploadPhotoAction(file);
      if (response.status && response.payload?.url) {
        setValue('image', response.payload.url, { shouldDirty: true });
      }
    } catch {
      toast.error(t('imageInvalidType'));
      if (lastPreviewUrl.current) URL.revokeObjectURL(lastPreviewUrl.current);
      lastPreviewUrl.current = null;
      setPreviewUrl(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-row items-center gap-4">
        {/* Preview */}
        <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-ds-2xl border border-ds-border-soft bg-ds-subtle">
          {resolvedSrc ? (
            <Image
              src={resolvedSrc}
              alt={tc('image')}
              width={112}
              height={112}
              className="size-full object-cover"
            />
          ) : (
            <ImageIcon className="size-7 text-ds-text-muted" aria-hidden />
          )}
        </div>

        {/* Upload control */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor={inputId}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'w-fit cursor-pointer disabled:cursor-not-allowed'
            )}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                {tc('uploading')}
              </>
            ) : (
              <>
                <CloudUpload className="size-4" aria-hidden />
                {tc('uploadImage')}
              </>
            )}
          </label>
          <input
            id={inputId}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES}
            disabled={isPending || readOnly}
            onChange={handleFileChange}
            className="sr-only"
          />
          {resolvedSrc && (
            <a
              href={resolvedSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-ds-text-primary underline underline-offset-4 hover:text-ds-primary-saturated"
            >
              {tc('viewImage')}
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}