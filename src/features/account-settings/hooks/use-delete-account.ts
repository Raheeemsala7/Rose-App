'use client';

import { useMutation } from '@tanstack/react-query';
import deleteAccountAction from '../actions/delete-account.action';

export default function useDeleteAccount() {
  return useMutation({
    mutationKey: ['delete-account'],
    mutationFn: () => deleteAccountAction(),
  });
}