'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { signOut } from 'next-auth/react';
import { Button } from '@/src/shared/components/ui/button';
import InputField from '@/src/shared/components/shared/input-field';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/shared/components/ui/dialog';
import useDeleteAccount from '../hooks/use-delete-account';

interface DeleteAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DeleteAccountDialog({ open, onOpenChange }: DeleteAccountDialogProps) {
  const t = useTranslations('accountSettings.profile');
  const { mutate: deleteAccount, isPending } = useDeleteAccount();

  const [confirmText, setConfirmText] = useState('');
  const confirmWord = t('confirm-word');
  const isMatch = confirmText.trim() === confirmWord;

  function handleDeleteAccount() {
    if (!isMatch) return;

    deleteAccount(undefined, {
      onSuccess: () => {
        toast.success(t('delete.success'));
        onOpenChange(false);
        signOut({ callbackUrl: '/login' });
      },
      onError: () => {
        toast.error(t('delete.failed'));
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-ds-plain text-ds-text-plain ring-ds-border-soft">
        <DialogHeader className="flex flex-col items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-full border border-ds-border-muted bg-ds-soft">
            <Trash2 className="size-6 text-ds-text-danger" aria-hidden="true" />
          </div>
          <DialogTitle className="text-xl font-semibold">{t('delete.title')}</DialogTitle>
          <DialogDescription className="text-justify text-sm text-ds-text-muted">
            {t('delete.description')}
          </DialogDescription>
        </DialogHeader>

        <InputField
          id="delete-confirm-input"
          label={t('confirm-word-label', { word: confirmWord })}
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder={confirmWord}
          autoComplete="off"
          disabled={isPending}
          required
          className="text-center"
        />

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className="flex-1 cursor-pointer sm:flex-none"
          >
            {t('delete.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteAccount}
            disabled={isPending || !isMatch}
            className="flex-1 cursor-pointer sm:flex-none"
          >
            {isPending ? t('delete.deleting') : t('delete.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}