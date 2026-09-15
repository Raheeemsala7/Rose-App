'use server';

import { revalidatePath } from 'next/cache';
import { HEADERS } from '@/src/shared/constant/api.constant';
import { RESPONSES } from '@/src/shared/constant/api.responses';
import { getNextAuthToken } from '@/src/shared/lib/utils/auth.utils';
import { getCategoriesApi } from '../apis/categories.api';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../schemas/category-form.schema';
import type { CreateCategoryInput, UpdateCategoryInput } from '../schemas/category-form.schema';
import type { Category } from '../types/categories';

export interface GetCategoriesListParams {
  page: number;
  limit: number;
  search?: string;
}

const ADMIN_CATEGORIES_PAGE = '/[locale]/admin/categories';

/**
 * Read action used as the React Query queryFn on the client. Runs on the
 * server so the categories list is always fetched with a fresh request and
 * re-queried after mutations without a full page reload.
 */
export async function getCategoriesListAction({
  page,
  limit,
  search,
}: GetCategoriesListParams) {
  return getCategoriesApi({ page, limit, search });
}

export async function createCategoryAction(input: CreateCategoryInput) {
  const parsed = createCategorySchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'titleRequired');
  }

  const token = await getNextAuthToken();
  if (!token?.token) return RESPONSES.unauthorized;

  const res = await fetch(`${process.env.API_URL}/categories`, {
    method: 'POST',
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
    body: JSON.stringify({
      title: parsed.data.title,
      image: parsed.data.image,
    }),
  });

  const data: ApiResponse<{ category: Category }> = await res.json();

  if (!data.status) {
    throw new Error(data.message || 'createFailed');
  }

  revalidatePath(ADMIN_CATEGORIES_PAGE, 'page');
  return data;
}

export async function updateCategoryAction(
  id: string,
  input: UpdateCategoryInput
) {
  const parsed = updateCategorySchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'titleRequired');
  }

  const token = await getNextAuthToken();
  if (!token?.token) return RESPONSES.unauthorized;

  const payload: UpdateCategoryInput = { title: parsed.data.title };
  if (parsed.data.image) payload.image = parsed.data.image;

  const res = await fetch(`${process.env.API_URL}/categories/${id}`, {
    method: 'PATCH',
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
    body: JSON.stringify(payload),
  });

  const data: ApiResponse<{ category: Category }> = await res.json();

  if (!data.status) {
    throw new Error(data.message || 'updateFailed');
  }

  revalidatePath(ADMIN_CATEGORIES_PAGE, 'page');
  return data;
}

export async function deleteCategoryAction(id: string) {
  const token = await getNextAuthToken();
  if (!token?.token) return RESPONSES.unauthorized;

  const res = await fetch(`${process.env.API_URL}/categories/${id}`, {
    method: 'DELETE',
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
  });

  const data: ApiResponse<never> = await res.json();

  if (!data.status) {
    throw new Error(data.message || 'deleteFailed');
  }

  revalidatePath(ADMIN_CATEGORIES_PAGE, 'page');
  return data;
}