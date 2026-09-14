'use server';

import { HEADERS } from '@/src/shared/constant/api.constant';
import { getNextAuthToken } from '@/src/shared/lib/utils/auth.utils';

export default async function deleteAccountAction(): Promise<ApiResponse<never>> {
  const token = await getNextAuthToken();
  if (!token) throw new Error('Unauthorized');

  const res = await fetch(`${process.env.API_URL}/users/account`, {
    method: 'DELETE',
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
  });

  const data: ApiResponse<never> = await res.json();

  if (!res.ok || !data.status) {
    throw new Error(data.message || 'Failed to delete account');
  }

  return data;
}