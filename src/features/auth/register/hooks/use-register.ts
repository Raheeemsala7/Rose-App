'use client';

import { useMutation } from '@tanstack/react-query';
import { registerAction } from '../actions/register.action';
import type { RegisterPayload } from '../types/register';

/**
 * Final registration mutation (all personal fields + password).
 * The mutation throws on failure so `error.message` can be rendered.
 */
export default function useRegister() {
  const { data, error, isPending, mutate, mutateAsync } = useMutation({
    mutationKey: ['register'],
    mutationFn: async (payload: RegisterPayload) => {
      const response = await registerAction(payload);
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
    registerAPI: mutate,
    registerAsync: mutateAsync,
  };
}