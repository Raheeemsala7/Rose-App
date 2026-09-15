'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  PackageOpen,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Link } from '@/src/i18n/navigation';
import InputField from '@/src/shared/components/shared/input-field';
import { Badge } from '@/src/shared/components/ui/badge';
import { Button, buttonVariants } from '@/src/shared/components/ui/button';
import { cn } from '@/src/shared/lib/utils';
import type { EntityListResult, EntityListRow } from './entity-config';
import { EntityListSkeleton } from './entity-list-skeleton';

interface EntityDataListShellProps {
  tNs: string;
  showProducts: boolean;
  hrefList: string;
  hrefNew: string;
  result: EntityListResult;
  page: number;
  searchValue: string;
  isPendingData: boolean;
  isRefreshing: boolean;
  isError: boolean;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onDelete: (row: EntityListRow) => void;
}

function RowImage({ src, alt }: { src: string; alt: string }) {
  const isUsable = src && (src.startsWith('/') || src.startsWith('http'));

  if (!isUsable) {
    return (
      <div className="flex size-14 shrink-0 items-center justify-center rounded-ds-2xl border border-ds-border-soft bg-ds-soft text-ds-text-muted">
        <ImageIcon className="size-5" aria-hidden />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={56}
      height={56}
      className="size-14 shrink-0 rounded-ds-2xl border border-ds-border-soft object-cover"
    />
  );
}

/**
 * Generic, presentational entity list (toolbar, rows, pagination, and the
 * loading / empty / error states). Data flows in as props from an
 * entity-specific wrapper that owns the React Query hooks.
 */
export function EntityDataListShell({
  tNs,
  showProducts,
  hrefList,
  hrefNew,
  result,
  page,
  searchValue,
  isPendingData,
  isRefreshing,
  isError,
  onSearchChange,
  onPageChange,
  onRetry,
  onDelete,
}: EntityDataListShellProps) {
  const t = useTranslations(tNs);
  const tc = useTranslations('dashboard.common');

  const { data: rows, totalPages } = result;
  const hasRows = rows.length > 0;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-ds-2xl border border-ds-border-soft bg-ds-plain px-4 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-ds-2xl bg-ds-danger-faint text-ds-text-danger">
          <AlertTriangle className="size-6" aria-hidden />
        </span>
        <p className="max-w-sm text-sm text-ds-text-muted">{tc('loadError')}</p>
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden />
          {tc('retry')}
        </Button>
      </div>
    );
  }

  if (isPendingData) {
    return <EntityListSkeleton />;
  }

  if (!hasRows) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-ds-2xl border border-ds-border-soft bg-ds-plain px-4 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-ds-2xl bg-ds-warning-faint text-ds-text-warning">
          <PackageOpen className="size-6" aria-hidden />
        </span>
        <p className="font-medium text-ds-text-plain">{t('emptyTitle')}</p>
        <p className="max-w-sm text-sm text-ds-text-muted">{t('emptyMessage')}</p>
        <Link href={hrefNew} className={cn(buttonVariants({ size: 'sm', variant: 'outline' }))}>
          <Plus className="size-4" aria-hidden />
          {t('addFirst')}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-ds-2xl border border-ds-border-soft bg-ds-plain p-4 md:p-6">
      {/* Title */}
      <h1 className="text-xl font-semibold tracking-tight text-ds-text-plain">{t('title')}</h1>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <InputField
          id="entity-list-search"
          label={tc('search')}
          placeholder={tc('search')}
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          hasSearch
          className="sm:max-w-xs"
        />
        <Link
          href={hrefNew}
          className={cn(buttonVariants({ size: 'default' }), 'justify-center sm:justify-start')}
        >
          <Plus className="size-4" aria-hidden />
          {t('addNew')}
        </Link>
      </div>

      {/* Column header (desktop) */}
      <div className="hidden items-center gap-4 px-4 text-xs font-medium uppercase tracking-wide text-ds-text-muted md:flex">
        <span className="flex-1">{tc('name')}</span>
        {showProducts && <span className="w-24 text-center">{tc('products')}</span>}
        <span className="w-24 text-end">{tc('actions')}</span>
      </div>

      {/* Rows */}
      <ul
        className={cn(
          'flex flex-col gap-3 transition-opacity',
          isRefreshing && 'opacity-60'
        )}
      >
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex items-center gap-3 rounded-ds-2xl border border-ds-border-soft p-3 sm:gap-4"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
              <RowImage src={row.image} alt={row.title} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ds-text-plain">{row.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  {row.immutable && (
                    <Badge variant="info">{tc('immutable')}</Badge>
                  )}
                  {showProducts && (
                    <span className="text-xs text-ds-text-muted md:hidden">
                      {tc('products')}:{' '}
                      <span className="font-semibold text-ds-text-default">
                        {row.productCount ?? 0}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {showProducts && (
              <div className="hidden w-24 text-center text-sm text-ds-text-muted md:block">
                {row.productCount ?? 0}
              </div>
            )}

            <div className="flex shrink-0 items-center gap-1.5">
              {row.immutable ? (
                <span
                  title={tc('immutable')}
                  className="inline-flex size-7 items-center justify-center rounded-ds-base border border-ds-border-soft text-ds-text-muted opacity-50"
                >
                  <Pencil className="size-4" aria-hidden />
                </span>
              ) : (
                <Link
                  href={`${hrefList}/${row.id}/edit`}
                  aria-label={tc('edit')}
                  title={tc('edit')}
                  className={cn(buttonVariants({ variant: 'outline', size: 'icon-sm' }))}
                >
                  <Pencil className="size-4" aria-hidden />
                </Link>
              )}

              {row.immutable ? (
                <span
                  title={tc('immutable')}
                  className="inline-flex size-7 items-center justify-center rounded-ds-base border border-ds-border-soft text-ds-text-muted opacity-50"
                >
                  <Trash2 className="size-4" aria-hidden />
                </span>
              ) : (
                <Button
                  variant="destructive"
                  size="icon-sm"
                  aria-label={tc('delete')}
                  title={tc('delete')}
                  onClick={() => onDelete(row)}
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 border-t border-ds-border-soft pt-4">
          <p className="text-xs text-ds-text-muted">
            {tc('pageInfo', { current: page, total: totalPages })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
              {tc('prev')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              {tc('next')}
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}