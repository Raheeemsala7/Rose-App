'use server';

import { HEADERS } from '@/src/shared/constant/api.constant';
import { getNextAuthToken } from '@/src/shared/lib/utils/auth.utils';
import type { ProfileFormValues } from '../schemas/profile-form.schema';
import type { AccountUser } from '../types/account';

export default async function updateProfileAction(
  payload: ProfileFormValues
): Promise<ApiResponse<{ user: AccountUser }>> {
  const token = await getNextAuthToken();
  if (!token) throw new Error('Unauthorized');

  const res = await fetch(`${process.env.API_URL}/users/profile`, {
    method: 'PATCH',
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
    body: JSON.stringify(payload),
  });

  const data: ApiResponse<{ user: AccountUser }> = await res.json();

  if (!res.ok || !data.status) {
    throw new Error(data.message || 'Failed to update profile');
  }

  return data;
}