import {
  CircleDollarSign,
  LayoutGrid,
  Package,
  ShoppingCart,
} from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/ui/card"
import { formatLocaleNumber } from "@/src/shared/lib/utils/format-number"
import type { DashboardPayload } from "@/src/features/admin/types/admin"
import { formatCurrency } from "../../lib/format"
import { CategoriesChart } from "./categories-chart"
import { LowStockList } from "./low-stock-list"
import { OrderStatusChart } from "./order-status-chart"
import { RevenueChart } from "./revenue-chart"
import { StatCard } from "./stat-card"
import { StatisticsEmptyState } from "./statistics-empty-state"
import { TopProductsTable } from "./top-products-table"

type StatisticsDashboardProps = {
  data: ApiResponse<DashboardPayload>
}

export async function StatisticsDashboard({
  data,
}: StatisticsDashboardProps) {
  const [api, locale, t] = await Promise.all([
    data,
    getLocale(),
    getTranslations("dashboard"),
  ])

  if (!api.status) {
    throw new Error(api.message || "Failed to load admin statistics")
  }

  console.log(api);
  
  
  const {
    summary,
    categories,
    orderStatus,
    revenue,
    topSellingProducts,
    lowStockProducts,
  } = api.payload
  console.log(revenue);

  const hasData =
    summary.totalOrders > 0 ||
    summary.totalProducts > 0 ||
    summary.totalCategories > 0 ||
    summary.totalRevenue > 0 ||
    categories.length > 0 ||
    revenue.points.length > 0 ||
    topSellingProducts.length > 0 ||
    lowStockProducts.length > 0

  if (!hasData) {
    return <StatisticsEmptyState />
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-ds-text-plain">
          {t("title")}
        </h1>
        <p className="text-sm text-ds-text-muted">{t("subtitle")}</p>
      </header>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          <StatCard
            label={t("summary.totalProducts")}
            value={formatLocaleNumber(summary.totalProducts, locale)}
            icon={Package}
            variant="red"
          />
          <StatCard
            label={t("summary.totalOrders")}
            value={formatLocaleNumber(summary.totalOrders, locale)}
            icon={ShoppingCart}
            variant="blue"
          />
          <StatCard
            label={t("summary.totalCategories")}
            value={formatLocaleNumber(summary.totalCategories, locale)}
            icon={LayoutGrid}
            variant="purple"
          />
          <StatCard
            label={t("summary.totalRevenue")}
            value={formatCurrency(summary.totalRevenue, summary.currency, locale)}
            icon={CircleDollarSign}
            variant="green"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t("categories.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoriesChart categories={categories} locale={locale} />
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{t("orderStatus.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <OrderStatusChart orderStatus={orderStatus} locale={locale} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("revenue.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            {revenue.points.length > 0 ? (
              <RevenueChart
                points={revenue.points}
                currency={summary.currency}
                locale={locale}
              />
            ) : (
              <p className="py-16 text-center text-sm text-ds-text-muted">
                {t("state.emptyMessage")}
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("topSelling.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <TopProductsTable
              products={topSellingProducts}
              currency={summary.currency}
              locale={locale}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("lowStock.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <LowStockList products={lowStockProducts} locale={locale} />
          </CardContent>
        </Card>
      </section>
    </div>
  )
}