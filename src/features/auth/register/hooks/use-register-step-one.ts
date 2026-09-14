'use client';

import { useMutation } from '@tanstack/react-query';
import { sendEmailVerificationAction } from '../actions/register.action';

/**
 * Sends the 6-digit verification code to the given email.
 * The mutation throws on failure so the caller can surface `error.message`.
 */
export default function useRegisterStepOne() {
  const { data, error, isPending, mutate, mutateAsync } = useMutation({
    mutationKey: ['register', 'send-email-verification'],
    mutationFn: async (email: string) => {
      const response = await sendEmailVerificationAction(email);
      if (!response?.status) {
        throw new Error(response?.message || 'Something went wrong');
      }
      return response;
    },
  });

  return {
    data,
    error,
    isPending,
    emailVerificationApi: mutate,
    emailVerificationAsync: mutateAsync,
  };
}