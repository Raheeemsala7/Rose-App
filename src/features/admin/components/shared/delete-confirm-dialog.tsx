'use client';

import { useTranslations } from 'next-intl';
import { Trash2 } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/shared/components/ui/dialog';
import { useDeleteCategory } from '@/src/features/categories/hooks/use-categories';
import { useDeleteOccasion } from '@/src/features/occasions/hooks/use-occasions';
import type { AdminEntityName } from './entity-config';

export interface DeleteTargetRow {
  id: string;
  title: string;
  immutable: boolean;
}

interface DeleteConfirmDialogProps {
  entity: AdminEntityName;
  item: DeleteTargetRow | null;
  onClose: () => void;
}

/**
 * Delete confirmation used by the entity lists. The entity-specific wrapper
 * owns the delete mutation so the hooks stay unconditional.
 */
export function DeleteConfirmDialog({ entity, item, onClose }: DeleteConfirmDialogProps) {
  if (entity === 'categories') {
    return <CategoryDeleteDialog item={item} onClose={onClose} />;
  }
  return <OccasionDeleteDialog item={item} onClose={onClose} />;
}

function CategoryDeleteDialog({
  item,
  onClose,
}: {
  item: DeleteTargetRow | null;
  onClose: () => void;
}) {
  const { mutate: deleteCategory, isPending } = useDeleteCategory();

  function confirmDelete() {
    if (!item) return;
    deleteCategory(item.id, { onSuccess: onClose });
  }

  return (
    <EntityDeleteDialog
      tNs="dashboard.categories"
      item={item}
      isPending={isPending}
      onConfirm={confirmDelete}
      onClose={onClose}
    />
  );
}

function OccasionDeleteDialog({
  item,
  onClose,
}: {
  item: DeleteTargetRow | null;
  onClose: () => void;
}) {
  const { mutate: deleteOccasion, isPending } = useDeleteOccasion();

  function confirmDelete() {
    if (!item) return;
    deleteOccasion(item.id, { onSuccess: onClose });
  }

  return (
    <EntityDeleteDialog
      tNs="dashboard.occasions"
      item={item}
      isPending={isPending}
      onConfirm={confirmDelete}
      onClose={onClose}
    />
  );
}

function EntityDeleteDialog({
  tNs,
  item,
  isPending,
  onConfirm,
  onClose,
}: {
  tNs: string;
  item: DeleteTargetRow | null;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const t = useTranslations(tNs);
  const tc = useTranslations('dashboard.common');

  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-ds-plain text-ds-text-plain ring-ds-border-soft">
        <DialogHeader className="flex flex-col items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-full border border-ds-border-muted bg-ds-soft">
            <Trash2 className="size-6 text-ds-text-danger" aria-hidden />
          </div>
          <DialogTitle className="text-xl font-semibold">{t('deleteConfirm.title')}</DialogTitle>
          <DialogDescription className="text-justify text-sm text-ds-text-muted">
            {t('deleteConfirm.message', { title: item?.title ?? '' })}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isPending}
            className="flex-1 cursor-pointer sm:flex-none"
          >
            {tc('cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending || !item}
            className="flex-1 cursor-pointer sm:flex-none"
          >
            {isPending ? tc('deleting') : tc('delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}