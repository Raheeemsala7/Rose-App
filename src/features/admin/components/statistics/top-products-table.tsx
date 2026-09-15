"use client"

import { useTranslations } from "next-intl"
import { formatCurrency } from "../../lib/format"
import { formatLocaleNumber } from "@/src/shared/lib/utils/format-number"
import type { TopSellingProduct } from "@/src/features/admin/types/admin"
import { ScrollArea } from "@/src/shared/components/ui/scroll-area"

type TopProductsTableProps = {
  products: TopSellingProduct[]
  currency: string
  locale: string
}

const rowBgClasses = [
  "bg-amber-50/70 dark:bg-amber-950/30",
  "bg-slate-50/70 dark:bg-slate-900/40",
  "bg-stone-100/70 dark:bg-stone-900/40",
  "bg-zinc-50/70 dark:bg-zinc-900/30",
  "bg-orange-50/60 dark:bg-orange-950/20",
  "bg-gray-50/70 dark:bg-gray-900/30",
  "bg-amber-100/50 dark:bg-amber-900/20",
  "bg-slate-100/60 dark:bg-slate-900/30",
  "bg-stone-50/70 dark:bg-stone-900/30",
  "bg-neutral-50/70 dark:bg-neutral-900/30",
]

const salesBadgeClasses = [
  "bg-amber-100/80 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  "bg-slate-100/80 text-slate-700 dark:bg-slate-800/50 dark:text-slate-200",
  "bg-stone-200/70 text-stone-700 dark:bg-stone-800/40 dark:text-stone-200",
  "bg-zinc-100/80 text-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-200",
  "bg-orange-100/70 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200",
]

export function TopProductsTable({
  products,
  currency,
  locale,
}: TopProductsTableProps) {
  const t = useTranslations("dashboard.topSelling")
  const td = useTranslations("dashboard")

  if (products.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-ds-text-muted">
        {td("state.emptyMessage")}
      </p>
    )
  }

  return (
    <ScrollArea className="h-[420px]">
      <ul className="flex flex-col gap-3 pr-2">
        {products.map((product, index) => {
          const rowIdx = index % rowBgClasses.length
          const badgeIdx = index % salesBadgeClasses.length
          return (
            <li
              key={product.productId}
              className={`flex items-center justify-between gap-3 rounded-lg px-4 py-3 ${rowBgClasses[rowIdx]}`}
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-semibold text-ds-text-plain">
                  {product.title}
                  <span className="ml-1.5 text-xs font-normal text-ds-text-muted">
                    ({formatCurrency(product.unitPrice, currency, locale)})
                  </span>
                </span>
              </div>
              <span
                className={`shrink-0 text-xs font-semibold tabular-nums rounded-md px-3 py-1.5 ${salesBadgeClasses[badgeIdx]}`}
              >
                {formatLocaleNumber(product.totalSales, locale)} {t("sales")}
              </span>
            </li>
          )
        })}
      </ul>
    </ScrollArea>
  )
}
