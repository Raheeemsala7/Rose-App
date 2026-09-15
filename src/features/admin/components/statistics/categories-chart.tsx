"use client"

import { useTranslations } from "next-intl"
import { formatNumber } from "../../lib/format"
import type { DashboardCategory } from "@/src/features/admin/types/admin"
import { ScrollArea } from "@/src/shared/components/ui/scroll-area"

type CategoriesChartProps = {
  categories: DashboardCategory[]
  locale: string
}

export function CategoriesChart({
  categories,
  locale,
}: CategoriesChartProps) {
  const t = useTranslations("dashboard.categoriesChart")
  const td = useTranslations("dashboard")

  if (categories.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-ds-text-muted">
        {td("state.emptyMessage")}
      </p>
    )
  }

  return (
    <ScrollArea className="h-72">
      <ul className="flex flex-col gap-1 pr-2">
        {categories.map((category) => (
          <li
            key={category.title}
            className="flex items-center justify-between py-3 border-b border-ds-border-soft last:border-0"
          >
            <span className="text-sm font-medium text-ds-text-default truncate">
              {category.title}
            </span>
            <span className="shrink-0 text-xs font-medium bg-ds-soft text-ds-text-muted px-2.5 py-1 rounded-md">
              {formatNumber(category.productCount, locale)} {t("products")}
            </span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}
