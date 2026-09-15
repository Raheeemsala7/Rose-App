import { getCategoryByIdApi } from '@/src/features/categories/apis/categories.api';
import type { Category } from '@/src/features/categories/types/categories';
import { AdminBreadcrumb } from '@/src/features/admin/components/shared/admin-breadcrumb';
import AdminEntityForm from '@/src/features/admin/components/shared/admin-entity-form';
import { EntityNotFound } from '@/src/features/admin/components/shared/entity-not-found';

interface EditCategoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = await params;

  let category: Category | null = null;
  try {
    const response = await getCategoryByIdApi(id);
    if (response.status) category = response.payload.category;
  } catch {
    category = null;
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
      <AdminBreadcrumb entity="categories" page="update" />
      {category ? (
        <AdminEntityForm
          entity="categories"
          mode="update"
          entityId={id}
          defaultValues={{ title: category.title, image: category.image }}
          itemTitle={category.title}
          readOnly={category.immutable}
        />
      ) : (
        <EntityNotFound entity="categories" />
      )}
    </div>
  );
}