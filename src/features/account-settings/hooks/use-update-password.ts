'use client';

import { useMutation } from '@tanstack/react-query';
import { updatePasswordAction } from '../actions/update-password.action';
import { AccountSettingsApiError } from '../lib/api-error';
import type { UpdatePasswordFormData } from '../types/account';

export default function useUpdatePassword() {
  return useMutation({
    mutationKey: ['update-password'],
    mutationFn: async (values: UpdatePasswordFormData) => {
      const response = await updatePasswordAction(values);
      if (!response.status) {
        // Backend field errors are carried so the form can map them per-field.
        throw AccountSettingsApiError.fromApiResponse(response);
      }
      return response;
    },
  });
}