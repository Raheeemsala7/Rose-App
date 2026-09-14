import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { HEADERS } from '@/src/shared/constant/api.constant';

export const runtime = 'nodejs';

/**
 * Keeps the auth token server-side while letting client components upload a
 * profile photo. A route handler is used instead of a Server Action so the
 * upload is not subject to the default 1MB server-action request limit.
 */
export async function POST(request: NextRequest) {
  const token = await getToken({
    req: request,
    cookieName: process.env.NEXT_AUTH_SESSION_COOKIE_NAME,
  });

  if (!token?.token) {
    return NextResponse.json(
      { status: false, code: 401, message: 'Unauthorized' },
      { status: 401 }
    );
  }

  const formData = await request.formData();
  const image = formData.get('image');

  if (!(image instanceof File)) {
    return NextResponse.json(
      { status: false, code: 400, message: 'Image file is required' },
      { status: 400 }
    );
  }

  const upstream = new FormData();
  upstream.append('image', image, image.name);

  const res = await fetch(`${process.env.API_URL}/upload`, {
    method: 'POST',
    headers: HEADERS.authorize(token.token),
    body: upstream,
  });

  const data: ApiResponse<{ url: string }> = await res.json();

  return NextResponse.json(data, { status: res.status });
}