"use client"

import { useTranslations } from "next-intl"
import { formatLocaleNumber } from "@/src/shared/lib/utils/format-number"
import type { LowStockProduct } from "@/src/features/admin/types/admin"
import { ScrollArea } from "@/src/shared/components/ui/scroll-area"

type LowStockListProps = {
  products: LowStockProduct[]
  locale: string
}

const CRITICAL_STOCK_THRESHOLD = 5
const WARNING_STOCK_THRESHOLD = 10

export function LowStockList({ products, locale }: LowStockListProps) {
  const t = useTranslations("dashboard")

  if (products.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-ds-text-muted">
        {t("state.emptyMessage")}
      </p>
    )
  }

  return (
    <ScrollArea className="h-[420px]">
      <ul className="flex flex-col pr-2">
        {products.map((product) => {
          const isCritical = product.stock <= CRITICAL_STOCK_THRESHOLD
          const isWarning =
            product.stock <= WARNING_STOCK_THRESHOLD && !isCritical

          let valueClass = "text-ds-text-plain font-medium"
          if (isCritical) {
            valueClass = "text-red-600 dark:text-red-400 font-semibold"
          } else if (isWarning) {
            valueClass = "text-red-500 dark:text-red-300 font-medium"
          }

          return (
            <li
              key={product.id}
              className="flex items-center justify-between gap-3 py-3 border-b border-ds-border-soft last:border-0"
            >
              <span className="min-w-0 truncate text-sm font-medium text-ds-text-default">
                {product.title}
              </span>
              <span
                className={`shrink-0 text-sm tabular-nums ${valueClass}`}
              >
                {formatLocaleNumber(product.stock, locale)}{" "}
                <span className="text-xs font-medium">{t("lowStock.units")}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </ScrollArea>
  )
}
