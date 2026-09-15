import { Suspense } from 'react';
import { getCategoriesApi } from '@/src/features/categories/apis/categories.api';
import { AdminBreadcrumb } from '@/src/features/admin/components/shared/admin-breadcrumb';
import EntityDataList from '@/src/features/admin/components/shared/entity-data-list';
import { EntityListSkeleton } from '@/src/features/admin/components/shared/entity-list-skeleton';
import { ENTITY_LIST_PAGE_LIMIT } from '@/src/features/admin/components/shared/entity-config';

interface CategoriesPageProps {
  searchParams: Promise<{ page?: string; search?: string }>;
}

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  const { page, search } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);

  // Kicked off eagerly so it overlaps with streaming, then consumed by the
  // client list inside `<Suspense>` (which shows the skeleton meanwhile).
  const dataPromise = getCategoriesApi({
    page: pageNumber,
    limit: ENTITY_LIST_PAGE_LIMIT,
    search,
  });

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
      <AdminBreadcrumb entity="categories" />
      <Suspense fallback={<EntityListSkeleton />}>
        <EntityDataList
          entity="categories"
          dataPromise={dataPromise}
          initialPage={pageNumber}
          initialSearch={search ?? ''}
        />
      </Suspense>
    </div>
  );
}