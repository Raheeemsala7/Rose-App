import { BarChart3 } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Card, CardContent } from "@/src/shared/components/ui/card"

export async function StatisticsEmptyState() {
  const t = await getTranslations("dashboard.state")

  return (
    <Card className="m-4 md:m-6 lg:m-8">
      <CardContent className="items-center justify-center gap-3 px-8 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-ds-base bg-ds-primary-faint text-ds-text-primary">
          <BarChart3 className="size-6" aria-hidden />
        </span>
        <p className="text-base font-medium text-ds-text-default">
          {t("emptyTitle")}
        </p>
        <p className="max-w-sm text-sm text-ds-text-muted">
          {t("emptyMessage")}
        </p>
      </CardContent>
    </Card>
  )
}