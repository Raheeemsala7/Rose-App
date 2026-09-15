import { ChevronRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/src/i18n/navigation';
import { ADMIN_ENTITY_CONFIG, type AdminEntityName } from './entity-config';

type BreadcrumbSection = 'list' | 'new' | 'update';

interface AdminBreadcrumbProps {
  entity: AdminEntityName;
  page?: BreadcrumbSection;
}

/**
 * Breadcrumb for the admin entity pages. Rendered on the server with a static
 * i18n namespace so no client JavaScript is shipped for it.
 */
export async function AdminBreadcrumb({ entity, page = 'list' }: AdminBreadcrumbProps) {
  const t = await getTranslations('dashboard');
  const config = ADMIN_ENTITY_CONFIG[entity];

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ds-text-muted">
        <li>
          <Link href="/admin" className="transition-colors hover:text-ds-text-plain">
            {t('breadcrumb.overview')}
          </Link>
        </li>
        <li aria-hidden className="flex">
          <ChevronRight className="size-4 rtl:rotate-180" />
        </li>
        <li>
          <Link href={config.hrefList} className="transition-colors hover:text-ds-text-plain">
            {t(`breadcrumb.${config.tKey}`)}
          </Link>
        </li>
        {page !== 'list' && (
          <>
            <li aria-hidden className="flex">
              <ChevronRight className="size-4 rtl:rotate-180" />
            </li>
            <li>
              <span className="font-medium text-ds-text-plain" aria-current="page">
                {t(page === 'new' ? 'breadcrumb.addNew' : 'breadcrumb.update')}
              </span>
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}