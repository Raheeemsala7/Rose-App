'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { signOut } from 'next-auth/react';
import { Button } from '@/src/shared/components/ui/button';
import InputField from '@/src/shared/components/shared/input-field';
import { FieldError } from '@/src/shared/components/ui/field';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import { updatePasswordSchema } from '../schemas/update-password.schema';
import type { UpdatePasswordFormData } from '../types/account';
import useUpdatePassword from '../hooks/use-update-password';
import { isAccountSettingsApiError } from '../lib/api-error';

export default function UpdatePasswordForm() {
  const t = useTranslations('accountSettings.updatePassword');
  const { mutate: updatePassword, isPending } = useUpdatePassword();
  const [backendErrors, setBackendErrors] = useState<Array<{ path: string; message: string }>>([]);

  const form = useForm<UpdatePasswordFormData>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const onSubmit = (data: UpdatePasswordFormData) => {
    setBackendErrors([]);
    updatePassword(data, {
      onSuccess: () => {
        toast.success(t('success'));
        form.reset();
        signOut({ callbackUrl: '/login' });
      },
      onError: (error: unknown) => {
        if (!isAccountSettingsApiError(error)) return;

        if (error.errors?.length) {
          setBackendErrors(error.errors);
          return;
        }

        setBackendErrors([{ path: '', message: error.message }]);
      },
    });
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex w-full flex-col gap-4 rounded-ds-2xl border border-ds-border-soft bg-ds-muted p-5"
    >
      {/* Current password */}
      <Controller
        name="currentPassword"
        control={form.control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="password"
              autoComplete="current-password"
              placeholder={t('placeholder')}
              label={t('oldPassword')}
              id="update-password-current"
              isError={fieldState.invalid}
            />
            {fieldState.invalid && (
              <FieldError
                className="text-ds-text-danger"
                errors={[{ message: getErrorMessage(t, fieldState.error?.message ?? '') }]}
              />
            )}
          </div>
        )}
      />

      <hr className="border-ds-border-muted" />

      {/* New password */}
      <Controller
        name="newPassword"
        control={form.control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="password"
              autoComplete="new-password"
              placeholder={t('placeholder')}
              label={t('newPassword')}
              id="update-password-new"
              isError={fieldState.invalid}
            />
            {fieldState.invalid && (
              <FieldError
                className="text-ds-text-danger"
                errors={[{ message: getErrorMessage(t, fieldState.error?.message ?? '') }]}
              />
            )}
          </div>
        )}
      />

      {/* Confirm new password */}
      <Controller
        name="confirmPassword"
        control={form.control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="password"
              autoComplete="new-password"
              placeholder={t('placeholder')}
              label={t('confirmPassword')}
              id="update-password-confirm"
              isError={fieldState.invalid}
            />
            {fieldState.invalid && (
              <FieldError
                className="text-ds-text-danger"
                errors={[{ message: getErrorMessage(t, fieldState.error?.message ?? '') }]}
              />
            )}
          </div>
        )}
      />

      {/* Backend errors */}
      {backendErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-ds-base border border-ds-border-danger-faint bg-ds-danger-fade p-3"
        >
          {backendErrors.map((err, index) => (
            <p key={index} className="text-sm text-ds-text-danger">
              {err.message}
            </p>
          ))}
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        loading={isPending}
        disabled={!form.formState.isValid}
        className="ml-auto w-full cursor-pointer sm:w-44"
      >
        {t('submit')}
      </Button>
    </form>
  );
}