'use server';

import { z } from 'zod';
import { HEADERS } from '@/src/shared/constant/api.constant';
import { registerPayloadSchema } from '../schemas/register.schema';
import type { RegisterPayload } from '../types/register';

/**
 * Registration requests are anonymous (no session token) and one-shot,
 * so they must never be cached.
 */
const emailSchema = z.string().trim().min(1).email();
const otpCodeSchema = z.string().trim().length(6);

async function postJson<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
  const response = await fetch(`${process.env.API_URL}${path}`, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: HEADERS.JsonBody,
    cache: 'no-store',
  });

  return (await response.json()) as ApiResponse<T>;
}

export async function sendEmailVerificationAction(email: string) {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) {
    return { status: false as const, code: 400, message: 'Invalid email address' };
  }

  return postJson<{ message?: string }>('/auth/send-email-verification', {
    email: parsed.data,
  });
}

export async function confirmEmailVerificationAction(values: { email: string; code: string }) {
  const parsed = z
    .object({ email: emailSchema, code: otpCodeSchema })
    .safeParse(values);
  if (!parsed.success) {
    return { status: false as const, code: 400, message: 'Invalid verification code' };
  }

  return postJson<{ message?: string }>('/auth/confirm-email-verification', parsed.data);
}

export async function registerAction(payload: RegisterPayload) {
  const parsed = registerPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return { status: false as const, code: 400, message: 'Invalid registration data' };
  }

  // The API rejects extra/mismatched fields; only forward the validated payload.
  return postJson<{ message?: string }>('/auth/register', parsed.data);
}