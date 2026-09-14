'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CloudUpload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useFormContext } from 'react-hook-form';
import { cn } from '@/src/shared/lib/utils';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import { photoFileSchema } from '../schemas/profile-form.schema';
import type { ProfileFormValues } from '../schemas/profile-form.schema';
import useUploadPhoto from '../hooks/use-upload-photo';
import type { AccountUser } from '../types/account';

interface ProfilePhotoProps {
  user: AccountUser;
}

export default function ProfilePhoto({ user }: ProfilePhotoProps) {
  const t = useTranslations('accountSettings.profile');
  const profileForm = useFormContext<ProfileFormValues>();
  const { uploadPhotoAction, isPending } = useUploadPhoto();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const lastPreviewUrl = useRef<string | null>(null);

  // Clean up previous object URLs without re-rendering on every change.
  useEffect(() => {
    return () => {
      if (lastPreviewUrl.current) URL.revokeObjectURL(lastPreviewUrl.current);
    };
  }, []);

  const resolvePhoto = (photo?: string | null) => {
    if (!photo) return null;
    if (photo.startsWith('/') || photo.startsWith('http')) return photo;
    return null;
  };

  const resolvedSrc = previewUrl ?? resolvePhoto(user.photo ?? null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset the input so the same file can be re-selected.
    event.target.value = '';
    if (!file) return;

    const parsed = photoFileSchema.safeParse({ photo: file });
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message;
      if (message) toast.error(getErrorMessage(t, message));
      return;
    }

    const localPreview = URL.createObjectURL(file);
    if (lastPreviewUrl.current) URL.revokeObjectURL(lastPreviewUrl.current);
    lastPreviewUrl.current = localPreview;
    setPreviewUrl(localPreview);
    setIsImageLoading(true);

    try {
      const data = await uploadPhotoAction(file);
      if (data.status && data.payload?.url) {
        profileForm.setValue('photo', data.payload.url, { shouldDirty: true });
      }
    } catch {
      toast.error(t('upload-failed'));
      if (lastPreviewUrl.current) URL.revokeObjectURL(lastPreviewUrl.current);
      lastPreviewUrl.current = null;
      setPreviewUrl(null);
    }
  };

  return (
    <div className="flex flex-row items-center gap-4">
      <div className="relative w-fit">
        {/* Image / Initials */}
        <div className="h-28 w-28 overflow-hidden rounded-full border border-ds-border-soft bg-ds-subtle sm:h-32 sm:w-32">
          {resolvedSrc ? (
            <Image
              src={resolvedSrc}
              alt="Profile photo"
              width={128}
              height={128}
              onLoad={() => setIsImageLoading(false)}
              className={cn(
                'h-full w-full object-cover transition-all duration-500 ease-out',
                isImageLoading ? 'scale-105 blur-md' : 'scale-100 blur-0'
              )}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-ds-subtle text-2xl font-bold text-ds-text-plain">
              {user.firstName.slice(0, 1).toUpperCase()}
              {user.lastName.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>

        {/* Upload overlay icon */}
        <div className="absolute bottom-0 right-0 flex size-9 items-center justify-center rounded-full border border-ds-border-soft bg-ds-subtle">
          {isPending || isImageLoading ? (
            <Loader2 className="size-5 animate-spin text-ds-text-plain" aria-hidden="true" />
          ) : (
            <CloudUpload className="size-5 text-ds-text-plain" aria-hidden="true" />
          )}
        </div>

        {/* Hidden file input */}
        <label htmlFor="profile-photo-upload" className="sr-only">
          {t('upload-photo-title')}
        </label>
        <input
          id="profile-photo-upload"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          disabled={isPending}
          onChange={handleFileChange}
          className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-wait"
        />
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1.5">
        <h2 className="text-base font-semibold text-ds-text-plain">
          {t('upload-photo-title')}
        </h2>
        <p className="text-sm font-normal text-ds-text-soft">
          {t('upload-photo-description')}
        </p>
      </div>
    </div>
  );
}