'use client';

import { Button } from '@/src/shared/components/ui/button';
import { UserRoundPen, Lock, LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { Link, usePathname } from '@/src/i18n/navigation';
import { useTranslations } from 'next-intl';

export default function AccountSettingsSidebar() {
  const pathname = usePathname();
  const t = useTranslations('accountSettings.sidebar');

  const settingsNavLinks = [
    {
      id: 1,
      name: t('profile'),
      href: '/account-settings',
      icon: <UserRoundPen className="size-5" aria-hidden="true" />,
    },
    {
      id: 2,
      name: t('changePassword'),
      href: '/account-settings/change-password',
      icon: <Lock className="size-5" aria-hidden="true" />,
    },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 rounded-ds-2xl border border-ds-border-soft bg-ds-muted p-3 md:sticky md:top-6 md:w-64 md:self-start md:p-4 lg:w-72">
      <nav aria-label={t('changePassword')}>
        <ul className="flex flex-col gap-1.5">
          {settingsNavLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== '/account-settings' && pathname.startsWith(link.href));
            return (
              <li key={link.id}>
                <Link
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-ds-base px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-ds-inverse text-ds-text-inverse'
                      : 'text-ds-text-plain hover:bg-ds-soft'
                  }`}
                >
                  {link.icon}
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Button
        variant="subtle"
        onClick={() => signOut({ callbackUrl: '/' })}
        className="w-full cursor-pointer justify-start text-ds-text-danger hover:bg-ds-soft"
      >
        <LogOut
          className="size-5 text-ds-text-danger rtl:rotate-180"
          aria-hidden="true"
        />
        {t('logout')}
      </Button>
    </aside>
  );
}