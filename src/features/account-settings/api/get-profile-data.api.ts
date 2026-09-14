import { HEADERS } from '@/src/shared/constant/api.constant';
import { RESPONSES } from '@/src/shared/constant/api.responses';
import { getNextAuthToken } from '@/src/shared/lib/utils/auth.utils';
import type { AccountUser } from '../types/account';

/**
 * Server-only profile fetch. Returns RESPONSES.unauthorized when no token is
 * present so the caller can show a proper auth error instead of leaking a
 * network error to the client.
 */
export async function getProfileData(): Promise<ApiResponse<{ user: AccountUser }>> {
  const token = await getNextAuthToken();
  if (!token) return RESPONSES.unauthorized;

  const res = await fetch(`${process.env.API_URL}/users/profile`, {
    method: 'GET',
    headers: {
      ...HEADERS.JsonBody,
      ...HEADERS.authorize(token.token),
    },
  });

  const data: ApiResponse<{ user: AccountUser }> = await res.json();

  if (!res.ok || !data.status) {
    throw new Error(data.message || 'Failed to get profile');
  }

  return data;
}