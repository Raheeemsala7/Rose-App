'use server';

import { revalidatePath } from 'next/cache';
import { HEADERS } from '@/src/shared/constant/api.constant';
import { RESPONSES } from '@/src/shared/constant/api.responses';
import { getNextAuthToken } from '@/src/shared/lib/utils/auth.utils';
import { getOccasionsApi } from '../apis/occasions.api';
import {
  createOccasionSchema,
  updateOccasionSchema,
} from '../schemas/occasion-form.schema';
import type { CreateOccasionInput, UpdateOccasionInput } from '../schemas/occasion-form.schema';
import type { Occasion } from '../types/occasions';

export interface GetOccasionsListParams {
  page: number;
  limit: number;
  search?: string;
}

const ADMIN_OCCASIONS_PAGE = '/[locale]/admin/occasions';

/**
 * Read action used as the React Query queryFn on the client. Runs on the
 * server so the occasions list is always fetched with a fresh request and
 * re-queried after mutations without a full page reload.
 */
export async function getOccasionsListAction({
  page,
  limit,
  search,
}: GetOccasionsListParams) {
  return getOccasionsApi({ page, limit, search });
}

export async function createOccasionAction(input: CreateOccasionInput) {
  const parsed = createOccasionSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'titleRequired');
  }

  const token = await getNextAuthToken();
  if (!token?.token) return RESPONSES.unauthorized;

  const res = await fetch(`${process.env.API_URL}/occasions`, {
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

  const data: ApiResponse<{ occasion: Occasion }> = await res.json();

  if (!data.status) {
    throw new Error(data.message || 'createFailed');
  }

  revalidatePath(ADMIN_OCCASIONS_PAGE, 'page');
  return data;
}

export async function updateOccasionAction(
  id: string,
  input: UpdateOccasionInput
) {
  const parsed = updateOccasionSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? 'titleRequired');
  }

  const token = await getNextAuthToken();
  if (!token?.token) return RESPONSES.unauthorized;

  const payload: UpdateOccasionInput = { title: parsed.data.title };
  if (parsed.data.image) payload.image = parsed.data.image;

  const res = await fetch(`${process.env.API_URL}/occasions/${id}`, {
    method: 'PATCH',
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
    body: JSON.stringify(payload),
  });

  const data: ApiResponse<{ occasion: Occasion }> = await res.json();

  if (!data.status) {
    throw new Error(data.message || 'updateFailed');
  }

  revalidatePath(ADMIN_OCCASIONS_PAGE, 'page');
  return data;
}

export async function deleteOccasionAction(id: string) {
  const token = await getNextAuthToken();
  if (!token?.token) return RESPONSES.unauthorized;

  const res = await fetch(`${process.env.API_URL}/occasions/${id}`, {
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

  revalidatePath(ADMIN_OCCASIONS_PAGE, 'page');
  return data;
}