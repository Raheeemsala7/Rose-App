import { AlertTriangle } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/src/i18n/navigation';
import { buttonVariants } from '@/src/shared/components/ui/button';
import { cn } from '@/src/shared/lib/utils';
import { ADMIN_ENTITY_CONFIG, type AdminEntityName } from './entity-config';

interface EntityNotFoundProps {
  entity: AdminEntityName;
}

/**
 * Inline fallback shown by the edit pages when the requested entity cannot be
 * loaded (missing id or a backend error).
 */
export async function EntityNotFound({ entity }: EntityNotFoundProps) {
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('dashboard.common');
  const config = ADMIN_ENTITY_CONFIG[entity];

  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-ds-2xl border border-ds-border-soft bg-ds-plain px-4 py-20 text-center">
      <span className="flex size-12 items-center justify-center rounded-ds-2xl bg-ds-danger-faint text-ds-text-danger">
        <AlertTriangle className="size-6" aria-hidden />
      </span>
      <p className="font-medium text-ds-text-plain">{t(`${config.tKey}.notFound`)}</p>
      <Link href={config.hrefList} className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}>
        {tc('backToList')}
      </Link>
    </div>
  );
}