export default function ProfileFormSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex w-full flex-col gap-5 rounded-ds-2xl border border-ds-border-soft bg-ds-muted p-5"
    >
      {/* Photo */}
      <div className="flex items-center gap-4">
        <div className="size-28 animate-pulse rounded-full bg-ds-soft sm:size-32" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-5 w-40 animate-pulse rounded-ds-base bg-ds-soft" />
          <div className="h-4 w-64 animate-pulse rounded-ds-base bg-ds-soft" />
        </div>
      </div>

      {/* First & last name */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="h-4 w-20 animate-pulse rounded-ds-base bg-ds-soft" />
          <div className="h-11 animate-pulse rounded-ds-base bg-ds-soft" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="h-4 w-20 animate-pulse rounded-ds-base bg-ds-soft" />
          <div className="h-11 animate-pulse rounded-ds-base bg-ds-soft" />
        </div>
      </div>

      {/* Email */}
      <div className="flex flex-col gap-2">
        <div className="h-4 w-16 animate-pulse rounded-ds-base bg-ds-soft" />
        <div className="h-11 animate-pulse rounded-ds-base bg-ds-soft" />
      </div>

      {/* Phone */}
      <div className="flex flex-col gap-2">
        <div className="h-4 w-16 animate-pulse rounded-ds-base bg-ds-soft" />
        <div className="h-11 animate-pulse rounded-ds-base bg-ds-soft" />
      </div>

      {/* Gender */}
      <div className="flex flex-col gap-2">
        <div className="h-4 w-16 animate-pulse rounded-ds-base bg-ds-soft" />
        <div className="h-11 animate-pulse rounded-ds-base bg-ds-soft" />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4">
        <div className="h-5 w-28 animate-pulse rounded-ds-base bg-ds-soft" />
        <div className="h-10 w-36 animate-pulse rounded-ds-base bg-ds-soft" />
      </div>
    </div>
  );
}