'use client';

import { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { MoveRight } from 'lucide-react';
import LangToggle from '@/src/shared/components/lang-toggle';
import SeparatorIcon from '@/public/icons/separator-icon';
import { Button } from '@/src/shared/components/ui/button';
import { Link, useRouter } from '@/src/i18n/navigation';
import useRegister from '../hooks/use-register';
import useRegisterStepOne from '../hooks/use-register-step-one';
import useRegisterStepTwo from '../hooks/use-register-step-two';
import { registerSchema } from '../schemas/register.schema';
import {
  EMAIL_KEY,
  OTP_END_KEY,
  OTP_RESEND_SECONDS,
  STEP_KEY,
} from '../lib/register-constants';
import type { RegisterFormValues, RegisterPayload } from '../types/register';
import RegisterStepper from './register-stepper';
import StepEmail from './register-steps/step-email';
import StepOtp from './register-steps/step-otp';
import StepPersonalInfo from './register-steps/step-personal-info';
import StepPassword from './register-steps/step-password';

export default function RegisterForm() {
  const t = useTranslations('auth.register');
  const router = useRouter();

  // The step and the verified email are restored from sessionStorage so a
  // mid-flow reload does not restart the whole process. Steps 3 and 4 hold
  // sensitive personal data + password, so a reload always takes the user
  // back to step 1 — those steps require a freshly verified OTP session.
  const [step, setStep] = useState(1);
  const [emailValue, setEmailValue] = useState('');

  const { error, isPending, registerAPI } = useRegister();
  const {
    error: stepOneError,
    isPending: stepOnePending,
    emailVerificationApi,
    emailVerificationAsync,
  } = useRegisterStepOne();
  const {
    error: stepTwoError,
    isPending: stepTwoPending,
    confirmEmailVerificationApi,
  } = useRegisterStepTwo();

  const isBusy = stepOnePending || stepTwoPending || isPending;

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      phone: '',
      otp: '',
      gender: undefined,
      password: '',
      confirmPassword: '',
    },
  });

  // Hydrate step/email from sessionStorage after mount.
  useEffect(() => {
    const savedStep = sessionStorage.getItem(STEP_KEY);
    const savedEmail = sessionStorage.getItem(EMAIL_KEY);
    let initialStep = savedStep ? Number(savedStep) : 1;

    if (!Number.isInteger(initialStep) || initialStep < 1 || initialStep > 4) {
      initialStep = 1;
    }

    if (initialStep === 3 || initialStep === 4) {
      sessionStorage.removeItem(STEP_KEY);
      sessionStorage.removeItem(EMAIL_KEY);
      sessionStorage.removeItem(OTP_END_KEY);
      initialStep = 1;
    } else if (initialStep > 1 && !savedEmail) {
      initialStep = 1;
    }

    // Reactive persistence to sessionStorage is an external-system sync, so
    // restoring state here cannot happen during the initial render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStep(initialStep);
    if (savedEmail) setEmailValue(savedEmail);
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STEP_KEY, String(step));
  }, [step]);

  useEffect(() => {
    if (emailValue) sessionStorage.setItem(EMAIL_KEY, emailValue);
  }, [emailValue]);

  const handleEditEmail = () => {
    setStep(1);
  };

  const resendCode = async () => {
    if (!emailValue) return;
    await emailVerificationAsync(emailValue);
    toast.success(t('resend-success'));
  };

  /**
   * Single submit handler driving every step:
   * - steps 1-3 validate only their own fields and advance or fire the
   *   relevant mutation (email verification / OTP verification).
   * - step 4 validates the whole form and submits registration.
   * Using the native form submit (button click or Enter key) keeps the
   * flow keyboard-friendly on every step.
   */
  const handleSubmitFlow = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (step === 1) {
      const isValid = await form.trigger('email');
      if (!isValid) return;

      const email = form.getValues('email').trim().toLowerCase();
      emailVerificationApi(email, {
        onSuccess: () => {
          // Start the resend countdown for the incoming OTP step.
          sessionStorage.setItem(
            OTP_END_KEY,
            String(Date.now() + OTP_RESEND_SECONDS * 1000)
          );
          setEmailValue(email);
          form.setValue('otp', '');
          setStep(2);
        },
      });
      return;
    }

    if (step === 2) {
      const isValid = await form.trigger('otp');
      if (!isValid || !emailValue) return;

      confirmEmailVerificationApi(
        { email: emailValue, code: form.getValues('otp').trim() },
        {
          onSuccess: () => setStep(3),
        }
      );
      return;
    }

    if (step === 3) {
      const isValid = await form.trigger([
        'firstName',
        'lastName',
        'username',
        'phone',
        'gender',
      ]);
      if (!isValid) return;
      setStep(4);
      return;
    }

    // Step 4 — full validation, then registration.
    const isValid = await form.trigger();
    if (!isValid) return;

    const values = form.getValues();
    const payload: RegisterPayload = {
      email: values.email.trim().toLowerCase(),
      password: values.password,
      confirmPassword: values.confirmPassword,
      firstName: values.firstName,
      lastName: values.lastName,
      username: values.username,
      gender: values.gender,
      phone: values.phone,
    };

    registerAPI(payload, {
      onSuccess: () => {
        toast.success(t('success'));
        sessionStorage.removeItem(STEP_KEY);
        sessionStorage.removeItem(EMAIL_KEY);
        sessionStorage.removeItem(OTP_END_KEY);
        router.push('/login');
      },
    });
  };

  const primaryLabel =
    step === 1
      ? t('button.next')
      : step === 2
        ? t('button.verify')
        : step === 3
          ? t('button.next')
          : t('button.create-account');

  return (
    <div>
      <LangToggle />

      <div className="mb-4 flex flex-col items-center justify-center gap-6">
        <SeparatorIcon />
        <div className="flex flex-col items-center gap-2">
          <h3 className="font-[family-name:var(--font-edwardian)] text-5xl text-ds-text-primary">
            {t('title')}
          </h3>
          {step === 1 && (
            <p className="text-ds-text-muted">{t('subtitle')}</p>
          )}
        </div>
      </div>

      <div className="mx-auto flex max-w-sm flex-col justify-center gap-3">
        <FormProvider {...form}>
          <form className="flex flex-col gap-5" onSubmit={handleSubmitFlow}>
            {step > 1 && (
              <>
                <RegisterStepper currentStep={step} />

                {/* Step header */}
                <div>
                  <h2 className="text-xl font-semibold text-ds-text-primary">
                    {step === 2 && t('header.title-description-step-2')}
                    {step === 3 && t('header.title-description-step-3')}
                    {step === 4 && t('header.title-description-step-4')}
                  </h2>

                  {step === 2 ? (
                    <p className="text-base font-normal text-ds-text-plain">
                      {t.rich('header.description-step-2', {
                        email: emailValue,
                        button: (chunk) => (
                          <button
                            type="button"
                            onClick={handleEditEmail}
                            aria-label="Edit email"
                            className="cursor-pointer font-medium text-ds-border-primary underline underline-offset-4"
                          >
                            {chunk}
                          </button>
                        ),
                      })}
                    </p>
                  ) : (
                    <p className="text-base font-normal text-ds-text-plain">
                      {step === 3
                        ? t('header.description-step-3')
                        : t('header.description-step-4')}
                    </p>
                  )}
                </div>
              </>
            )}

            {step === 1 && <StepEmail apiError={stepOneError} />}

            {step === 2 && (
              <StepOtp
                apiError={stepTwoError}
                isPending={isBusy}
                onResend={resendCode}
              />
            )}

            {step === 3 && <StepPersonalInfo />}

            {step === 4 && <StepPassword apiError={error} />}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((prev) => Math.max(1, prev - 1))}
                  disabled={isBusy}
                  className="flex-1 cursor-pointer"
                >
                  {t('button.back')}
                </Button>
              )}

              <Button
                type="submit"
                loading={isBusy}
                className="flex-1 cursor-pointer"
              >
                {primaryLabel}
                <MoveRight size={18} aria-hidden="true" className="shrink-0" />
              </Button>
            </div>
          </form>
        </FormProvider>

        {/* Support links */}
        {step === 1 ? (
          <p className="mt-9 border-t border-ds-border-muted pt-5 text-center text-sm font-medium text-ds-text-plain">
            {t.rich('register-support.step-1', {
              a: (chunk) => (
                <Link href="/login" className="font-bold text-ds-text-primary">
                  {chunk}
                </Link>
              ),
            })}
          </p>
        ) : (
          <p className="mt-9 border-t border-ds-border-muted pt-5 text-center text-sm font-medium text-ds-text-plain">
            {t.rich('register-support.step-2', {
              a: (chunk) => (
                <Link href="/contact" className="font-bold text-ds-text-primary">
                  {chunk}
                </Link>
              ),
            })}
          </p>
        )}
      </div>
    </div>
  );
}