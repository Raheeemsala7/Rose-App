import { cn } from '@/src/shared/lib/utils';

/**
 * Loading placeholder shown while the initial server fetch for an entity
 * list is streaming inside `<Suspense>`.
 */
export function EntityListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex flex-col gap-4 rounded-ds-2xl border border-ds-border-soft bg-ds-plain p-4 md:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-9 w-full max-w-72 animate-pulse rounded-ds-base bg-ds-soft" />
        <div className="h-9 w-36 animate-pulse rounded-ds-base bg-ds-soft" />
      </div>

      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'flex items-center gap-4 rounded-ds-2xl border border-ds-border-soft bg-ds-plain p-3',
              index === 4 && 'hidden sm:flex'
            )}
          >
            <div className="size-14 shrink-0 animate-pulse rounded-ds-2xl bg-ds-soft" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-4 w-2/3 animate-pulse rounded-ds-base bg-ds-soft" />
              <div className="h-3 w-1/3 animate-pulse rounded-ds-base bg-ds-soft" />
            </div>
            <div className="flex gap-2">
              <div className="size-9 animate-pulse rounded-ds-base bg-ds-soft" />
              <div className="size-9 animate-pulse rounded-ds-base bg-ds-soft" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}