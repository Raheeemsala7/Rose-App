import { AdminBreadcrumb } from '@/src/features/admin/components/shared/admin-breadcrumb';
import AdminEntityForm from '@/src/features/admin/components/shared/admin-entity-form';

export default function NewOccasionPage() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
      <AdminBreadcrumb entity="occasions" page="new" />
      <AdminEntityForm
        entity="occasions"
        mode="create"
        defaultValues={{ title: '', image: '' }}
      />
    </div>
  );
}