'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/src/i18n/navigation';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import {
  createOccasionAction,
  deleteOccasionAction,
  getOccasionsListAction,
  updateOccasionAction,
  type GetOccasionsListParams,
} from '../actions/occasions.action';
import type { OccasionsPayload } from '../apis/occasions.api';
import type { CreateOccasionInput, UpdateOccasionInput } from '../schemas/occasion-form.schema';

export const OCCASIONS_QUERY_KEY = ['admin-occasions'] as const;

export function useGetOccasionsQuery(
  params: GetOccasionsListParams,
  initialData?: ApiResponse<OccasionsPayload>
) {
  return useQuery({
    queryKey: [...OCCASIONS_QUERY_KEY, params],
    queryFn: () => getOccasionsListAction(params),
    initialData,
    // The server component already fetched the first page; skip the mount refetch.
    refetchOnMount: false,
    staleTime: 30_000,
  });
}

export function useCreateOccasion() {
  const t = useTranslations('dashboard.occasions');
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['create-occasion'],
    mutationFn: (input: CreateOccasionInput) => createOccasionAction(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OCCASIONS_QUERY_KEY });
      toast.success(t('created'));
      router.push('/admin/occasions');
    },
    onError: (err) => {
      toast.error(
        getErrorMessage(t, err instanceof Error ? err.message : t('createFailed'))
      );
    },
  });
}

export function useUpdateOccasion() {
  const t = useTranslations('dashboard.occasions');
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['update-occasion'],
    mutationFn: ({ id, input }: { id: string; input: UpdateOccasionInput }) =>
      updateOccasionAction(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OCCASIONS_QUERY_KEY });
      toast.success(t('updated'));
      router.push('/admin/occasions');
    },
    onError: (err) => {
      toast.error(
        getErrorMessage(t, err instanceof Error ? err.message : t('updateFailed'))
      );
    },
  });
}

export function useDeleteOccasion() {
  const t = useTranslations('dashboard.occasions');
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['delete-occasion'],
    mutationFn: (id: string) => deleteOccasionAction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OCCASIONS_QUERY_KEY });
      toast.success(t('deleted'));
    },
    onError: (err) => {
      toast.error(
        getErrorMessage(t, err instanceof Error ? err.message : t('deleteFailed'))
      );
    },
  });
}