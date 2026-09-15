'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/src/i18n/navigation';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import { createCategoryAction, deleteCategoryAction, getCategoriesListAction, updateCategoryAction, type GetCategoriesListParams } from '../actions/categories.action';
import type { CategoriesPayload } from '../apis/categories.api';
import type { CreateCategoryInput, UpdateCategoryInput } from '../schemas/category-form.schema';

export const CATEGORIES_QUERY_KEY = ['admin-categories'] as const;

export function useGetCategoriesQuery(
  params: GetCategoriesListParams,
  initialData?: ApiResponse<CategoriesPayload>
) {
  return useQuery({
    queryKey: [...CATEGORIES_QUERY_KEY, params],
    queryFn: () => getCategoriesListAction(params),
    initialData,
    // The server component already fetched the first page; skip the mount refetch.
    refetchOnMount: false,
    staleTime: 30_000,
  });
}

export function useCreateCategory() {
  const t = useTranslations('dashboard.categories');
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['create-category'],
    mutationFn: (input: CreateCategoryInput) => createCategoryAction(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      toast.success(t('created'));
      router.push('/admin/categories');
    },
    onError: (err) => {
      toast.error(
        getErrorMessage(t, err instanceof Error ? err.message : t('createFailed'))
      );
    },
  });
}

export function useUpdateCategory() {
  const t = useTranslations('dashboard.categories');
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['update-category'],
    mutationFn: ({ id, input }: { id: string; input: UpdateCategoryInput }) =>
      updateCategoryAction(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      toast.success(t('updated'));
      router.push('/admin/categories');
    },
    onError: (err) => {
      toast.error(
        getErrorMessage(t, err instanceof Error ? err.message : t('updateFailed'))
      );
    },
  });
}

export function useDeleteCategory() {
  const t = useTranslations('dashboard.categories');
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['delete-category'],
    mutationFn: (id: string) => deleteCategoryAction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
      toast.success(t('deleted'));
    },
    onError: (err) => {
      toast.error(
        getErrorMessage(t, err instanceof Error ? err.message : t('deleteFailed'))
      );
    },
  });
}