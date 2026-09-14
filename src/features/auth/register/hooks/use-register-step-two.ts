'use client';

import { useMutation } from '@tanstack/react-query';
import { confirmEmailVerificationAction } from '../actions/register.action';

export default function useRegisterStepTwo() {
  const { data, error, isPending, mutate, mutateAsync } = useMutation({
    mutationKey: ['register', 'confirm-email-verification'],
    mutationFn: async (values: { email: string; code: string }) => {
      const response = await confirmEmailVerificationAction(values);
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
    confirmEmailVerificationApi: mutate,
    confirmEmailVerificationAsync: mutateAsync,
  };
}