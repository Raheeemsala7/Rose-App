import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { authOptions } from '@/src/auth';
import UpdatePasswordForm from '@/src/features/account-settings/components/update-password-form';

export default async function ChangePasswordPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');

  const t = await getTranslations('accountSettings.updatePassword');

  return (
    <div className="flex w-full flex-col gap-4">
      <h2 className="text-2xl font-semibold text-ds-text-plain md:text-3xl">
        {t('title')}
      </h2>
      <UpdatePasswordForm />
    </div>
  );
}