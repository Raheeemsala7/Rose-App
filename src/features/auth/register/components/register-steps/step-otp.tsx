'use client';

import { useCallback, useEffect, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import InputField from '@/src/shared/components/shared/input-field';
import { FieldError } from '@/src/shared/components/ui/field';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import { OTP_END_KEY, OTP_RESEND_SECONDS } from '../../lib/register-constants';
import type { RegisterFormValues } from '../../types/register';
import ApiErrorBanner from './api-error-banner';

interface StepOtpProps {
  apiError?: Error | null;
  isPending?: boolean;
  onResend: () => Promise<unknown>;
}

export default function StepOtp({ apiError, isPending, onResend }: StepOtpProps) {
  const t = useTranslations('auth.register');
  const { control } = useFormContext<RegisterFormValues>();

  // Resume the resend countdown when this step is (re)created, e.g. after a
  // reload. The step mounts only client-side after the email step, so reading
  // sessionStorage during initialization is safe.
  const [countdownSeconds, setCountdownSeconds] = useState(() => {
    if (typeof window === 'undefined') return 0;
    const storedEnd = Number(sessionStorage.getItem(OTP_END_KEY) || 0);
    return storedEnd > Date.now()
      ? Math.max(0, Math.ceil((storedEnd - Date.now()) / 1000))
      : 0;
  });
  const [endTime, setEndTime] = useState(() => {
    if (typeof window === 'undefined') return 0;
    const storedEnd = Number(sessionStorage.getItem(OTP_END_KEY) || 0);
    return storedEnd > Date.now() ? storedEnd : 0;
  });
  const [resendError, setResendError] = useState('');

  // Tick the countdown every second while it is active.
  useEffect(() => {
    if (!endTime) return;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setCountdownSeconds(remaining);
      if (remaining <= 0) {
        setEndTime(0);
        sessionStorage.removeItem(OTP_END_KEY);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [endTime]);

  const startCountdown = useCallback(() => {
    const end = Date.now() + OTP_RESEND_SECONDS * 1000;
    sessionStorage.setItem(OTP_END_KEY, String(end));
    setEndTime(end);
    setCountdownSeconds(OTP_RESEND_SECONDS);
  }, []);

  const handleResend = async () => {
    setResendError('');
    try {
      await onResend();
      startCountdown();
    } catch (error) {
      setResendError(error instanceof Error ? error.message : '');
    }
  };

  return (
    <div className="space-y-4">
      <Controller
        name="otp"
        control={control}
        render={({ field, fieldState }) => (
          <div>
            <InputField
              {...field}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              label={t('fields.otp')}
              placeholder={t('fields.otpPlaceholder')}
              isError={fieldState.invalid}
              id="register-otp"
              onChange={(event) =>
                field.onChange(event.target.value.replace(/\D/g, '').slice(0, 6))
              }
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

      <div className="flex items-center justify-center border-t border-ds-border-muted pt-4">
        {countdownSeconds > 0 ? (
          <p className="text-sm font-medium text-ds-text-muted" aria-live="polite">
            {t('resend-code-countdown', { countdown: countdownSeconds })}
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={isPending}
            className="cursor-pointer text-sm font-semibold text-ds-text-primary underline underline-offset-4 hover:text-ds-primary-saturated disabled:pointer-events-none disabled:opacity-50"
          >
            {t('send-new-code')}
          </button>
        )}
      </div>

      {(apiError?.message || resendError) && (
        <ApiErrorBanner message={apiError?.message || resendError} />
      )}
    </div>
  );
}