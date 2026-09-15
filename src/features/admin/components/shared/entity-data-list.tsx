'use client';

import { use, useEffect, useState } from 'react';
import { usePathname, useRouter } from '@/src/i18n/navigation';
import { useGetCategoriesQuery } from '@/src/features/categories/hooks/use-categories';
import type { CategoriesPayload } from '@/src/features/categories/apis/categories.api';
import { useGetOccasionsQuery } from '@/src/features/occasions/hooks/use-occasions';
import type { OccasionsPayload } from '@/src/features/occasions/apis/occasions.api';
import {
  ADMIN_ENTITY_CONFIG,
  ENTITY_LIST_PAGE_LIMIT,
  type AdminEntityName,
  type EntityListResult,
} from './entity-config';
import { EntityDataListShell } from './entity-data-list-shell';
import { DeleteConfirmDialog, type DeleteTargetRow } from './delete-confirm-dialog';

/**
 * The server page fetches the first page and hands the promise down. The leaf
 * below consumes it with `use()` so the client query is seeded with server
 * data instead of issuing a duplicate request on mount.
 */
export interface EntityDataListProps {
  entity: AdminEntityName;
  dataPromise: Promise<ApiResponse<CategoriesPayload> | ApiResponse<OccasionsPayload>>;
  initialPage?: number;
  initialSearch?: string;
}

/**
 * Shared entry point for the categories / occasions admin lists. It only
 * selects the entity-specific wrapper so the wrapped hooks stay unconditional
 * and the client bundle stays small.
 */
export default function EntityDataList(props: EntityDataListProps) {
  return props.entity === 'categories' ? (
    <CategoriesEntityDataList
      dataPromise={props.dataPromise as Promise<ApiResponse<CategoriesPayload>>}
      initialPage={props.initialPage}
      initialSearch={props.initialSearch}
    />
  ) : (
    <OccasionsEntityDataList
      dataPromise={props.dataPromise as Promise<ApiResponse<OccasionsPayload>>}
      initialPage={props.initialPage}
      initialSearch={props.initialSearch}
    />
  );
}

/**
 * Shared pagination + debounced search state, kept in sync with the URL so
 * the current view stays shareable and the query keys stay explicit.
 */
function useEntityListNavigation(initialPage: number, initialSearch: string) {
  const router = useRouter();
  const pathname = usePathname();
  const [page, setPage] = useState(initialPage);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);

  useEffect(() => {
    const handler = setTimeout(() => {
      const next = searchInput.trim();
      if (next === debouncedSearch) return;
      setDebouncedSearch(next);
      setPage(1);
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput, debouncedSearch]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [page, debouncedSearch, pathname, router]);

  return { page, searchInput, debouncedSearch, setPage, setSearchInput };
}

function toCategoriesResult(response: ApiResponse<CategoriesPayload>): EntityListResult {
  if (!response.status) return { data: [], totalPages: 0, total: 0 };
  return {
    data: response.payload.data.map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      immutable: item.immutable,
      productCount: item._count.products,
    })),
    totalPages: Number(response.payload.metadata.totalPages) || 0,
    total: Number(response.payload.metadata.total) || 0,
  };
}

function toOccasionsResult(response: ApiResponse<OccasionsPayload>): EntityListResult {
  if (!response.status) return { data: [], totalPages: 0, total: 0 };
  return {
    data: response.payload.data.map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      immutable: item.immutable,
    })),
    totalPages: Number(response.payload.metadata.totalPages) || 0,
    total: Number(response.payload.metadata.total) || 0,
  };
}

interface CategoriesEntityDataListProps {
  dataPromise: Promise<ApiResponse<CategoriesPayload>>;
  initialPage?: number;
  initialSearch?: string;
}

interface OccasionsEntityDataListProps {
  dataPromise: Promise<ApiResponse<OccasionsPayload>>;
  initialPage?: number;
  initialSearch?: string;
}

function CategoriesEntityDataList({
  dataPromise,
  initialPage = 1,
  initialSearch = '',
}: CategoriesEntityDataListProps) {
  const initialData = use(dataPromise);
  const config = ADMIN_ENTITY_CONFIG.categories;
  const { page, searchInput, debouncedSearch, setPage, setSearchInput } =
    useEntityListNavigation(initialPage, initialSearch);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTargetRow | null>(null);

  const query = useGetCategoriesQuery(
    { page, limit: ENTITY_LIST_PAGE_LIMIT, search: debouncedSearch || undefined },
    initialData
  );

  const result = toCategoriesResult(query.data ?? initialData);

  useEffect(() => {
    if (result.totalPages > 0 && page > result.totalPages) setPage(result.totalPages);
  }, [result.totalPages, page, setPage]);

  return (
    <>
      <EntityDataListShell
        tNs={`dashboard.${config.tKey}`}
        showProducts={config.showProducts}
        hrefList={config.hrefList}
        hrefNew={config.hrefNew}
        result={result}
        page={page}
        searchValue={searchInput}
        isPendingData={query.isPending}
        isRefreshing={query.isFetching && !query.isPending}
        isError={query.isError}
        onSearchChange={setSearchInput}
        onPageChange={(next) => setPage(Math.max(1, next))}
        onRetry={() => void query.refetch()}
        onDelete={(row) =>
          setDeleteTarget({ id: row.id, title: row.title, immutable: row.immutable })
        }
      />
      <DeleteConfirmDialog entity="categories" item={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </>
  );
}

function OccasionsEntityDataList({
  dataPromise,
  initialPage = 1,
  initialSearch = '',
}: OccasionsEntityDataListProps) {
  const initialData = use(dataPromise);
  const config = ADMIN_ENTITY_CONFIG.occasions;
  const { page, searchInput, debouncedSearch, setPage, setSearchInput } =
    useEntityListNavigation(initialPage, initialSearch);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTargetRow | null>(null);

  const query = useGetOccasionsQuery(
    { page, limit: ENTITY_LIST_PAGE_LIMIT, search: debouncedSearch || undefined },
    initialData
  );

  const result = toOccasionsResult(query.data ?? initialData);

  useEffect(() => {
    if (result.totalPages > 0 && page > result.totalPages) setPage(result.totalPages);
  }, [result.totalPages, page, setPage]);

  return (
    <>
      <EntityDataListShell
        tNs={`dashboard.${config.tKey}`}
        showProducts={config.showProducts}
        hrefList={config.hrefList}
        hrefNew={config.hrefNew}
        result={result}
        page={page}
        searchValue={searchInput}
        isPendingData={query.isPending}
        isRefreshing={query.isFetching && !query.isPending}
        isError={query.isError}
        onSearchChange={setSearchInput}
        onPageChange={(next) => setPage(Math.max(1, next))}
        onRetry={() => void query.refetch()}
        onDelete={(row) =>
          setDeleteTarget({ id: row.id, title: row.title, immutable: row.immutable })
        }
      />
      <DeleteConfirmDialog entity="occasions" item={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </>
  );
}