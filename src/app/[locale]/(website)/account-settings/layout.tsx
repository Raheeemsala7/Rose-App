import AccountSettingsSidebar from '@/src/features/account-settings/components/settings-sidebar';
import { getTranslations } from 'next-intl/server';

export default async function AccountSettingsLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('accountSettings');
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 md:py-12">
      {/* Section Title */}
      <h1 className="mb-6 text-3xl font-bold text-ds-text-plain md:mb-9 md:text-5xl">
        {t('title')}
      </h1>

      {/* Settings Sidebar and Content */}
      <div className="flex flex-col gap-6 md:flex-row md:gap-8">
        <AccountSettingsSidebar />
        {/* Content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}