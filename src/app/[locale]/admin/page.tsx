import { Suspense } from "react"
import { getAdminStatisticsApi } from "@/src/features/admin/apis/admin.api"
import { StatisticsDashboard } from "@/src/features/admin/components/statistics/statistics-dashboard"
import { StatisticsSkeleton } from "@/src/features/admin/components/statistics/statistics-skeleton"

export default async function AdminDashboardPage() {
  // Fetch is kicked off eagerly so it overlaps with streaming the layout,
  // then the async child awaits it inside Suspense for the loading state.
  const statistics = await  getAdminStatisticsApi()

  return (
    <Suspense fallback={<StatisticsSkeleton />}>
      <StatisticsDashboard data={statistics} />
    </Suspense>
  )
}