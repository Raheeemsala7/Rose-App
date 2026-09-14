'use server';

import { HEADERS } from '@/src/shared/constant/api.constant';
import { RESPONSES } from '@/src/shared/constant/api.responses';
import { getNextAuthToken } from '@/src/shared/lib/utils/auth.utils';
import type { UpdatePasswordFormData } from '../types/account';

export async function updatePasswordAction(
  payload: UpdatePasswordFormData
): Promise<ApiResponse<undefined>> {
  const token = await getNextAuthToken();
  if (!token) return RESPONSES.unauthorized as ApiResponse<undefined>;

  const res = await fetch(`${process.env.API_URL}/users/change-password`, {
    method: 'POST',
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
    body: JSON.stringify(payload),
  });

  return (await res.json()) as ApiResponse<undefined>;
}