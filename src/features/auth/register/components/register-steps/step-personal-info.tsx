'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import InputField from '@/src/shared/components/shared/input-field';
import { FieldError } from '@/src/shared/components/ui/field';
import { cn } from '@/src/shared/lib/utils';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import type { Gender, RegisterFormValues } from '../../types/register';

const GENDER_OPTIONS: Array<{ value: Gender; labelKey: 'male' | 'female' }> = [
  { value: 'MALE', labelKey: 'male' },
  { value: 'FEMALE', labelKey: 'female' },
];

export default function StepPersonalInfo() {
  const t = useTranslations('auth.register');
  const { control } = useFormContext<RegisterFormValues>();

  return (
    <div className="space-y-4">
      {/* First & last name */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          name="firstName"
          control={control}
          render={({ field, fieldState }) => (
            <div>
              <InputField
                {...field}
                type="text"
                autoComplete="given-name"
                label={t('fields.firstName')}
                placeholder={t('fields.firstNamePlaceholder')}
                isError={fieldState.invalid}
                id="register-first-name"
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
          name="lastName"
          control={control}
          render={({ field, fieldState }) => (
            <div>
              <InputField
                {...field}
                type="text"
                autoComplete="family-name"
                label={t('fields.lastName')}
                placeholder={t('fields.lastNamePlaceholder')}
                isError={fieldState.invalid}
                id="register-last-name"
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
      </div>

      <Controller
        name="username"
        control={control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="text"
              autoComplete="username"
              label={t('fields.username')}
              placeholder={t('fields.usernamePlaceholder')}
              isError={fieldState.invalid}
              id="register-username"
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
        name="phone"
        control={control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              label={t('fields.phone')}
              placeholder={t('fields.phonePlaceholder')}
              isError={fieldState.invalid}
              id="register-phone"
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

      {/* Gender */}
      <Controller
        name="gender"
        control={control}
        render={({ field, fieldState }) => {
          const groupId = 'register-gender-label';
          return (
            <div>
              <span
                id={groupId}
                className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-50"
              >
                {t('fields.gender')}
              </span>

              <div
                role="radiogroup"
                aria-labelledby={groupId}
                className="grid grid-cols-2 gap-3"
              >
                {GENDER_OPTIONS.map((option) => {
                  const isSelected = field.value === option.value;
                  return (
                    <label
                      key={option.value}
                      className={cn(
                        'flex cursor-pointer items-center justify-center rounded-ds-base border-[1.5px] px-4 py-3 text-sm font-medium transition-colors',
                        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ds-primary-faint',
                        isSelected
                          ? 'border-ds-primary bg-ds-primary-fade text-ds-text-primary'
                          : 'border-ds-border-default text-ds-text-default hover:bg-ds-soft'
                      )}
                    >
                      <input
                        type="radio"
                        name={field.name}
                        value={option.value}
                        checked={isSelected}
                        onChange={() => field.onChange(option.value)}
                        onBlur={field.onBlur}
                        className="sr-only"
                      />
                      {t(`gender.${option.labelKey}`)}
                    </label>
                  );
                })}
              </div>

              {fieldState.invalid && (
                <FieldError
                  className="text-ds-text-danger"
                  errors={[{ message: getErrorMessage(t, fieldState.error?.message ?? '') }]}
                />
              )}
            </div>
          );
        }}
      />
    </div>
  );
}