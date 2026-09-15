"use client"

import { useState, useMemo } from "react"
import { useTranslations } from "next-intl"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  XAxis,
  YAxis,
} from "recharts"
import { formatCompact, formatCurrency } from "../../lib/format"
import type { RevenuePoint } from "@/src/features/admin/types/admin"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/src/shared/components/ui/chart"

type RevenueChartProps = {
  points: RevenuePoint[]
  currency: string
  locale: string
}

type PeriodTab = "monthly" | "lastWeek"

export function RevenueChart({ points, currency, locale }: RevenueChartProps) {
  const t = useTranslations("dashboard.revenue")
  const [activeTab, setActiveTab] = useState<PeriodTab>("monthly")

  const config = {
    revenue: {
      label: t("revenue"),
      color: "hsl(0 72% 51%)",
    },
  } satisfies ChartConfig

  const peakPoint = useMemo(() => {
    if (points.length === 0) return null
    return points.reduce(
      (max, p) => (p.revenue > max.revenue ? p : max),
      points[0]
    )
  }, [points])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-1 self-end">
        <button
          type="button"
          onClick={() => setActiveTab("monthly")}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
            activeTab === "monthly"
              ? "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
              : "text-ds-text-muted hover:text-ds-text-default"
          }`}
        >
          {t("periodMonthly")}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("lastWeek")}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
            activeTab === "lastWeek"
              ? "bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400"
              : "text-ds-text-muted hover:text-ds-text-default"
          }`}
        >
          {t("periodLastWeek")}
        </button>
      </div>

      <ChartContainer config={config} className="h-72 w-full">
        <AreaChart
          data={points}
          accessibilityLayer
          margin={{ top: 24, right: 8, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(0 72% 51%)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="hsl(0 72% 51%)" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="var(--border-soft)"
            strokeDasharray="3 3"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={16}
            tick={{ fontSize: 12, fill: "var(--text-muted)" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={48}
            tickFormatter={(value: number) => formatCompact(value, locale)}
            tick={{ fontSize: 12, fill: "var(--text-muted)" }}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border-soft)" }}
            content={(tooltipProps) => (
              <ChartTooltipContent
                active={tooltipProps.active}
                payload={tooltipProps.payload}
                label={tooltipProps.label}
                valueFormatter={(value) =>
                  formatCurrency(Number(value), currency, locale)
                }
              />
            )}
          />
          <Area
            dataKey="revenue"
            type="monotone"
            fill="url(#colorRevenue)"
            stroke="hsl(0 72% 51%)"
            strokeWidth={2.5}
          />
          {peakPoint && (
            <ReferenceDot
              x={peakPoint.label}
              y={peakPoint.revenue}
              r={6}
              fill="hsl(0 72% 51%)"
              stroke="white"
              strokeWidth={2}
              label={{
                value: formatCurrency(peakPoint.revenue, currency, locale),
                position: "top",
                fill: "hsl(0 72% 51%)",
                fontSize: 12,
                fontWeight: 600,
              }}
            />
          )}
        </AreaChart>
      </ChartContainer>
    </div>
  )
}
