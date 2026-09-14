'use client';

import { use, useState } from 'react';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { Button } from '@/src/shared/components/ui/button';
import InputField from '@/src/shared/components/shared/input-field';
import { FieldError } from '@/src/shared/components/ui/field';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import { profileFormSchema, type ProfileFormValues } from '../schemas/profile-form.schema';
import type { AccountUser } from '../types/account';
import useUpdateProfile from '../hooks/use-update-profile';
import ProfilePhoto from './profile-photo';
import DeleteAccountDialog from './delete-account-dialog';

interface ProfileFormProps {
  profileData: Promise<ApiResponse<{ user: AccountUser }>>;
}

export default function ProfileForm({ profileData }: ProfileFormProps) {
  const t = useTranslations('accountSettings.profile');
  const tGender = useTranslations('auth.register.gender');

  const data = use(profileData);
  const user = data.status ? data.payload.user : null;

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { update } = useSession();
  const { updateProfileAction, isPending } = useUpdateProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      photo: user?.photo ?? '',
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone ?? '',
    },
  });

  async function handleSubmitChanges(values: ProfileFormValues) {
    try {
      await updateProfileAction(values);
    } catch {
      return;
    }

    if (user) {
      await update({
        user: {
          ...user,
          ...values,
        },
      });
    }

    form.reset(values);
    toast.success(t('update-success'));
  }

  if (!data.status) {
    // No token present — treat as an auth problem instead of rendering blank fields.
    return (
      <div className="flex flex-col items-center gap-4 rounded-ds-2xl border border-ds-border-danger-faint bg-ds-danger-fade p-12 text-center">
        <p className="text-lg font-semibold text-ds-text-plain">{t('update-failed')}</p>
      </div>
    );
  }

  const profileUser = data.payload.user;

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmitChanges)}
        className="flex w-full flex-col gap-4 rounded-ds-2xl border border-ds-border-soft bg-ds-muted p-5"
      >
        {/* Photo */}
        <ProfilePhoto user={profileUser} />

        {/* Fields */}
        <div className="flex flex-col gap-2.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {/* First name */}
            <Controller
              name="firstName"
              control={form.control}
              render={({ field, fieldState }) => (
                <div>
                  <InputField
                    {...field}
                    autoComplete="given-name"
                    label={t('firstName')}
                    id="profile-first-name"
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

            {/* Last name */}
            <Controller
              name="lastName"
              control={form.control}
              render={({ field, fieldState }) => (
                <div>
                  <InputField
                    {...field}
                    autoComplete="family-name"
                    label={t('lastName')}
                    id="profile-last-name"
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
          </div>

          {/* Email */}
          <InputField
            defaultValue={profileUser.email}
            readOnly
            autoComplete="email"
            label={t('email')}
            id="profile-email"
          />

          {/* Phone */}
          <Controller
            name="phone"
            control={form.control}
            render={({ field, fieldState }) => (
              <div>
                <InputField
                  {...field}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  label={t('phone')}
                  id="profile-phone"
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

          {/* Gender */}
          <InputField
            defaultValue={
              profileUser.gender === 'MALE' ? tGender('male') : tGender('female')
            }
            readOnly
            label={t('gender')}
            id="profile-gender"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-6">
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="cursor-pointer text-base font-medium text-ds-text-primary underline underline-offset-4 hover:text-ds-primary-saturated"
          >
            {t('delete-account')}
          </button>

          <Button
            type="submit"
            disabled={isPending || !form.formState.isDirty}
            className="w-36 cursor-pointer sm:w-44"
          >
            {isPending ? t('saving') : t('submit-changes')}
          </Button>
        </div>

        {/* Delete dialog */}
        <DeleteAccountDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen} />
      </form>
    </FormProvider>
  );
}