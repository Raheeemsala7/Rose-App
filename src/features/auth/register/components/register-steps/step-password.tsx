'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import InputField from '@/src/shared/components/shared/input-field';
import { FieldError } from '@/src/shared/components/ui/field';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import type { RegisterFormValues } from '../../types/register';
import ApiErrorBanner from './api-error-banner';

interface StepPasswordProps {
  apiError?: Error | null;
}

export default function StepPassword({ apiError }: StepPasswordProps) {
  const t = useTranslations('auth.register');
  const { control } = useFormContext<RegisterFormValues>();

  return (
    <div className="space-y-4">
      <Controller
        name="password"
        control={control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="password"
              autoComplete="new-password"
              label={t('fields.password')}
              placeholder={t('fields.passwordPlaceholder')}
              isError={fieldState.invalid}
              id="register-password"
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

      <Controller
        name="confirmPassword"
        control={control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="password"
              autoComplete="new-password"
              label={t('fields.confirmPassword')}
              placeholder={t('fields.confirmPasswordPlaceholder')}
              isError={fieldState.invalid}
              id="register-confirm-password"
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

      <ApiErrorBanner message={apiError?.message ?? ''} />
    </div>
  );
}