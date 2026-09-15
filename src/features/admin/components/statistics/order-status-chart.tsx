"use client"

import { useTranslations } from "next-intl"
import { Cell, Pie, PieChart } from "recharts"
import { formatNumber } from "../../lib/format"
import type { DashboardOrderStatus } from "@/src/features/admin/types/admin"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/src/shared/components/ui/chart"

const SLICE_KEYS = ["completed", "inProgress", "canceled"] as const

type OrderStatusChartProps = {
  orderStatus: DashboardOrderStatus
  locale: string
}

export function OrderStatusChart({
  orderStatus,
  locale,
}: OrderStatusChartProps) {
  const t = useTranslations("dashboard")

  const config = {
    completed: {
      label: t("orderStatus.completed"),
      color: "var(--text-success)",
    },
    inProgress: {
      label: t("orderStatus.inProgress"),
      color: "var(--chart-3)",
    },
    canceled: {
      label: t("orderStatus.canceled"),
      color: "var(--chart-4)",
    },
  } satisfies ChartConfig

  const data = SLICE_KEYS.map((key) => ({
    name: key,
    value: orderStatus[key].count,
  })).filter((slice) => slice.value > 0)

  const hasData = orderStatus.totalOrders > 0 && data.length > 0

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <ChartContainer config={config} className="h-64 w-full">
          <PieChart
            margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
            accessibilityLayer={hasData}
          >
            <ChartTooltip
              content={(tooltipProps) => (
                <ChartTooltipContent
                  active={tooltipProps.active}
                  payload={tooltipProps.payload}
                  label={tooltipProps.label}
                  labelFormatter={(label) =>
                    label ? t(`orderStatus.${String(label)}`) : undefined
                  }
                  valueFormatter={(value) =>
                    formatNumber(Number(value), locale)
                  }
                />
              )}
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="70%"
              outerRadius="95%"
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((slice) => (
                <Cell
                  key={slice.name}
                  fill={`var(--color-${slice.name})`}
                  role="img"
                  aria-label={t(`orderStatus.${slice.name}`)}
                />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>

        {hasData && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1">
            <span className="text-2xl font-semibold tracking-tight tabular-nums text-ds-text-plain">
              {formatNumber(orderStatus.totalOrders, locale)}
            </span>
            <span className="text-xs text-ds-text-muted">
              {t("orderStatus.total")}
            </span>
          </div>
        )}
      </div>

      {hasData ? (
        <ul className="flex flex-col gap-2">
          {SLICE_KEYS.map((key) => (
            <li
              key={key}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: `var(--color-${key})` }}
                />
                <span className="truncate text-ds-text-muted">
                  {t(`orderStatus.${key}`)}
                </span>
              </span>
              <span className="shrink-0 font-medium tabular-nums text-ds-text-plain">
                {formatNumber(orderStatus[key].count, locale)}{" "}
                <span className="text-ds-text-muted">
                  ({formatNumber(orderStatus[key].percent, locale)}%)
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-sm text-ds-text-muted">
          {t("state.emptyMessage")}
        </p>
      )}
    </div>
  )
}