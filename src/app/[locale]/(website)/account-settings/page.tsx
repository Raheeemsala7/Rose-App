import { Suspense } from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/src/auth';
import { getProfileData } from '@/src/features/account-settings/api/get-profile-data.api';
import ProfileForm from '@/src/features/account-settings/components/profile-form';
import ProfileFormSkeleton from '@/src/features/account-settings/components/profile-form-skeleton';

export default async function AccountSettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');

  const profileData = getProfileData();

  return (
    <Suspense fallback={<ProfileFormSkeleton />}>
      <ProfileForm profileData={profileData} />
    </Suspense>
  );
}