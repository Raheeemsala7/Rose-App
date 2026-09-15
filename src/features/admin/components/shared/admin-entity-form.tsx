'use client';

import { Controller, FormProvider, useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { Link } from '@/src/i18n/navigation';
import InputField from '@/src/shared/components/shared/input-field';
import { FieldError } from '@/src/shared/components/ui/field';
import { Badge } from '@/src/shared/components/ui/badge';
import { Button, buttonVariants } from '@/src/shared/components/ui/button';
import { cn } from '@/src/shared/lib/utils';
import { getErrorMessage } from '@/src/shared/lib/utils/get-error-message';
import { useCreateCategory, useUpdateCategory } from '@/src/features/categories/hooks/use-categories';
import {
  categoryFormSchema,
  type CategoryFormValues,
} from '@/src/features/categories/schemas/category-form.schema';
import { useCreateOccasion, useUpdateOccasion } from '@/src/features/occasions/hooks/use-occasions';
import {
  occasionFormSchema,
  type OccasionFormValues,
} from '@/src/features/occasions/schemas/occasion-form.schema';
import type { AdminEntityName } from './entity-config';
import { ImageUploadField } from './image-upload-field';

interface AdminEntityFormProps {
  entity: AdminEntityName;
  mode: 'create' | 'update';
  entityId?: string;
  defaultValues: { title: string; image?: string };
  itemTitle?: string;
  readOnly?: boolean;
}

/**
 * Create/update form shared by the categories and occasions pages. The
 * entity-specific wrappers own the react-hook-form instance plus the
 * create/update mutations so the hooks stay unconditional.
 */
export default function AdminEntityForm({
  entity,
  mode,
  entityId,
  defaultValues,
  itemTitle,
  readOnly = false,
}: AdminEntityFormProps) {
  if (entity === 'categories') {
    return (
      <CategoryEntityForm
        mode={mode}
        entityId={entityId}
        defaultValues={defaultValues}
        itemTitle={itemTitle}
        readOnly={readOnly}
      />
    );
  }
  return (
    <OccasionEntityForm
      mode={mode}
      entityId={entityId}
      defaultValues={defaultValues}
      itemTitle={itemTitle}
      readOnly={readOnly}
    />
  );
}

interface EntityFormBodyProps {
  entity: AdminEntityName;
  tNs: string;
  mode: 'create' | 'update';
  hrefList: string;
  itemTitle: string;
  readOnly: boolean;
  form: UseFormReturn<EntityFormValues>;
  isPending: boolean;
  onSubmit: (values: EntityFormValues) => void;
}

interface EntityFormValues {
  title: string;
  image?: string;
}

/**
 * Presentational form body shared by both entities. All stateful behaviour
 * (validation, mutation) is driven from props.
 */
function EntityFormBody({
  entity,
  tNs,
  mode,
  hrefList,
  itemTitle,
  readOnly,
  form,
  isPending,
  onSubmit,
}: EntityFormBodyProps) {
  const t = useTranslations(tNs);
  const tc = useTranslations('dashboard.common');

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-5 rounded-ds-2xl border border-ds-border-soft bg-ds-muted p-5 md:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold tracking-tight text-ds-text-plain">
            {mode === 'create' ? t('addNewTitle') : t('editTitle', { title: itemTitle })}
          </h1>
          {readOnly && <Badge variant="info">{tc('immutable')}</Badge>}
        </div>

        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-1.5">
              <InputField
                {...field}
                id="entity-form-title"
                label={tc('name')}
                placeholder={t('namePlaceholder')}
                isError={fieldState.invalid}
                disabled={readOnly}
              />
              {fieldState.invalid && (
                <FieldError
                  className="text-ds-text-danger"
                  errors={[{ message: getErrorMessage(t, fieldState.error?.message ?? '') }]}
                />
              )}
            </div>
          )}
        />

        <ImageUploadField entity={entity} readOnly={readOnly} />

        <div className="flex flex-col-reverse gap-2 border-t border-ds-border-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={hrefList}
            className={cn(buttonVariants({ variant: 'outline' }), 'justify-center sm:w-44 sm:justify-start')}
          >
            {tc('cancel')}
          </Link>
          <Button
            type="submit"
            disabled={isPending || readOnly}
            className="sm:w-44"
          >
            {isPending ? tc('saving') : tc('submit')}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}

function CategoryEntityForm({
  mode,
  entityId,
  defaultValues,
  itemTitle = '',
  readOnly,
}: {
  mode: 'create' | 'update';
  entityId?: string;
  defaultValues: { title: string; image?: string };
  itemTitle?: string;
  readOnly: boolean;
}) {
  const { mutate: createCategory, isPending: isCreating } = useCreateCategory();
  const { mutate: updateCategory, isPending: isUpdating } = useUpdateCategory();
  const isPending = mode === 'create' ? isCreating : isUpdating;

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { title: defaultValues.title, image: defaultValues.image ?? '' },
  });

  function onSubmit(values: CategoryFormValues) {
    const input = { title: values.title, image: values.image ?? '' };
    if (mode === 'create') {
      createCategory(input);
    } else if (entityId) {
      updateCategory({ id: entityId, input: { title: values.title, image: values.image || undefined } });
    }
  }

  return (
    <EntityFormBody
      entity="categories"
      tNs="dashboard.categories"
      mode={mode}
      hrefList="/admin/categories"
      itemTitle={itemTitle}
      readOnly={readOnly}
      form={form}
      isPending={isPending}
      onSubmit={onSubmit}
    />
  );
}

function OccasionEntityForm({
  mode,
  entityId,
  defaultValues,
  itemTitle = '',
  readOnly,
}: {
  mode: 'create' | 'update';
  entityId?: string;
  defaultValues: { title: string; image?: string };
  itemTitle?: string;
  readOnly: boolean;
}) {
  const { mutate: createOccasion, isPending: isCreating } = useCreateOccasion();
  const { mutate: updateOccasion, isPending: isUpdating } = useUpdateOccasion();
  const isPending = mode === 'create' ? isCreating : isUpdating;

  const form = useForm<OccasionFormValues>({
    resolver: zodResolver(occasionFormSchema),
    defaultValues: { title: defaultValues.title, image: defaultValues.image ?? '' },
  });

  function onSubmit(values: OccasionFormValues) {
    const input = { title: values.title, image: values.image ?? '' };
    if (mode === 'create') {
      createOccasion(input);
    } else if (entityId) {
      updateOccasion({ id: entityId, input: { title: values.title, image: values.image || undefined } });
    }
  }

  return (
    <EntityFormBody
      entity="occasions"
      tNs="dashboard.occasions"
      mode={mode}
      hrefList="/admin/occasions"
      itemTitle={itemTitle}
      readOnly={readOnly}
      form={form}
      isPending={isPending}
      onSubmit={onSubmit}
    />
  );
}