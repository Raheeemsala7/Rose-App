import { getOccasionByIdApi } from '@/src/features/occasions/apis/occasions.api';
import type { Occasion } from '@/src/features/occasions/types/occasions';
import { AdminBreadcrumb } from '@/src/features/admin/components/shared/admin-breadcrumb';
import AdminEntityForm from '@/src/features/admin/components/shared/admin-entity-form';
import { EntityNotFound } from '@/src/features/admin/components/shared/entity-not-found';

interface EditOccasionPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditOccasionPage({ params }: EditOccasionPageProps) {
  const { id } = await params;

  let occasion: Occasion | null = null;
  try {
    const response = await getOccasionByIdApi(id);
    if (response.status) occasion = response.payload.occasion;
  } catch {
    occasion = null;
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
      <AdminBreadcrumb entity="occasions" page="update" />
      {occasion ? (
        <AdminEntityForm
          entity="occasions"
          mode="update"
          entityId={id}
          defaultValues={{ title: occasion.title, image: occasion.image }}
          itemTitle={occasion.title}
          readOnly={occasion.immutable}
        />
      ) : (
        <EntityNotFound entity="occasions" />
      )}
    </div>
  );
}