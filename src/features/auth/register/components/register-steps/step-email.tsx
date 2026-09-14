'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import InputField from '@/src/shared/components/shared/input-field';
import { FieldError } from '@/src/shared/components/ui/field';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import type { RegisterFormValues } from '../../types/register';
import ApiErrorBanner from './api-error-banner';

interface StepEmailProps {
  apiError?: Error | null;
}

export default function StepEmail({ apiError }: StepEmailProps) {
  const t = useTranslations('auth.register');
  const { control } = useFormContext<RegisterFormValues>();

  return (
    <div className="space-y-4">
      <Controller
        name="email"
        control={control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="email"
              inputMode="email"
              autoComplete="email"
              label={t('fields.email')}
              placeholder={t('fields.emailPlaceholder')}
              isError={fieldState.invalid}
              id="register-email"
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