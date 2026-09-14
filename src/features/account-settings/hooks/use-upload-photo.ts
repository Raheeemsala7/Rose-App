'use client';

import { useMutation } from '@tanstack/react-query';

/**
 * Uploads the profile photo through the `/api/upload` route handler so the
 * auth token never reaches the browser context.
 */
export default function useUploadPhoto() {
  const { mutateAsync, isPending, error } = useMutation({
    mutationKey: ['upload-photo'],
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data: ApiResponse<{ url: string }> = await response.json();

      if (!response.ok || !data.status) {
        throw new Error(data.message || 'Failed to upload photo');
      }

      return data;
    },
  });

  return { uploadPhotoAction: mutateAsync, isPending, error };
}