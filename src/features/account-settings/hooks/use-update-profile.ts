'use client';

import { useMutation } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import updateProfileAction from '../actions/update-profile.action';
import type { ProfileFormValues } from '../schemas/profile-form.schema';

export default function useUpdateProfile() {
  const t = useTranslations('accountSettings.profile');

  const mutation = useMutation({
    mutationKey: ['update-profile'],
    mutationFn: (values: ProfileFormValues) => updateProfileAction(values),
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : t('update-failed'));
    },
  });

  return {
    data: mutation.data,
    updateProfileAction: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
  };
}