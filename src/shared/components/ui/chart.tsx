"use client"

import * as React from "react"
import * as RechartsPrimitive from "recharts"
import type { TooltipPayloadEntry } from "recharts"
import { cn } from "@/src/shared/lib/utils"

// A chart config maps a data key to its label + color so chart tooltips,
// legends and series can share one source of truth. Colors accept either a
// single value (plain CSS color or var) or light/dark theme variants.
type ChartColor = string | { light: string; dark: string }

export type ChartConfig = {
  [key in string]: {
    label?: React.ReactNode
    icon?: React.ComponentType
    color?: ChartColor
  }
}

type ChartConfigItem = { key: string; light: string; dark?: string }

function resolveColors(config: ChartConfig): ChartConfigItem[] {
  return Object.entries(config).map(([key, value]) => {
    if (typeof value.color === "object" && value.color !== null) {
      return { key, light: value.color.light ?? "", dark: value.color.dark }
    }
    return { key, light: value.color ?? "var(--foreground)" }
  })
}

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />")
  }
  return context
}

function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"]
}) {
  const generatedId = React.useId()
  const chartId = `chart-${id ?? generatedId.replace(/:/g, "")}`
  const colors = React.useMemo(() => resolveColors(config), [config])

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart-slot="chart"
        data-chart={chartId}
        className={cn(
          "flex min-w-0 items-stretch text-xs [&_.recharts-wrapper]:flex-1",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} colors={colors} />
        <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

// Exposes each series color as a `--color-<key>` CSS variable on the chart
// root, with a `.dark` override when a dark variant is provided. Series then
// simply use `fill="var(--color-<key>)"` / `stroke="var(--color-<key>)"`.
function ChartStyle({
  id,
  colors,
}: {
  id: string
  colors: ChartConfigItem[]
}) {
  const hasDark = colors.some(({ dark }) => typeof dark === "string")

  const css = [
    `[data-chart="${id}"]{${colors
      .map(({ key, light }) => `--color-${key}:${light};`)
      .join("")}}`,
    hasDark
      ? `.dark [data-chart="${id}"]{${colors
          .map(({ key, dark }) =>
            typeof dark === "string" ? `--color-${key}:${dark};` : ""
          )
          .join("")}}`
      : "",
  ].join("")

  return <style dangerouslySetInnerHTML={{ __html: css }} />
}

export const ChartTooltip = RechartsPrimitive.Tooltip

type TooltipItem = {
  dataKey: string | number
  value: unknown
  name: string | number
  color?: string
  fill?: string
}

type ChartTooltipContentProps = {
  active?: boolean
  payload?: readonly TooltipPayloadEntry[]
  label?: string | number
  hideLabel?: boolean
  hideIndicator?: boolean
  labelKey?: string
  labelFormatter?: (label: string | number | undefined) => React.ReactNode
  valueFormatter?: (value: unknown, name?: string | number) => React.ReactNode
}

function ChartTooltipContent({
  active,
  payload,
  label,
  hideLabel,
  hideIndicator,
  labelKey,
  labelFormatter,
  valueFormatter,
}: ChartTooltipContentProps) {
  const { config } = useChart()

  if (!active || !payload?.length) {
    return null
  }

  const items = payload
    .map((entry, index): TooltipItem | null => {
      const { dataKey, value, name, color, fill } =
        entry as TooltipPayloadEntry
      if (value == null) return null
      const normalizedDataKey =
        typeof dataKey === "string" || typeof dataKey === "number"
          ? dataKey
          : index
      const normalizedName =
        typeof name === "string" || typeof name === "number"
          ? name
          : normalizedDataKey
      return {
        dataKey: normalizedDataKey,
        value,
        name: normalizedName,
        color: color ?? fill,
      }
    })
    .filter((item): item is TooltipItem => item !== null)

  const labelKeyValue: string | number | undefined = labelKey
    ? ((payload[0] as { payload?: Record<string, unknown> }).payload?.[
        labelKey
      ] as string | number | undefined)
    : label
  const labelNode = labelFormatter
    ? labelFormatter(labelKeyValue)
    : labelKeyValue

  const title =
    labelKeyValue != null && !hideLabel ? (
      <div className="text-xs font-medium text-ds-text-default">{labelNode}</div>
    ) : null

  return (
    <div
      role="status"
      className="grid min-w-32 items-start gap-1.5 rounded-lg border border-ds-border-soft bg-ds-elevated px-3 py-2 shadow-ds-soft"
    >
      {title}
      <div className="grid gap-1.5">
        {items.map((item, index) => {
          const color = item.color ?? "var(--foreground)"
          const configLabel =
            config[item.dataKey]?.label ?? config[item.name]?.label
          return (
            <div
              key={`${item.dataKey}-${index}`}
              className="flex items-center gap-2"
            >
              {!hideIndicator && (
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
              )}
              <span className="text-ds-text-muted">
                {configLabel ?? item.name}
              </span>
              <span className="ms-auto font-medium tabular-nums text-ds-text-plain">
                {valueFormatter
                  ? valueFormatter(item.value, item.dataKey)
                  : String(item.value)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

type LegendPayloadItem = {
  value?: string | number
  dataKey?: string | number
  color?: string
}

function ChartLegendContent({
  payload,
  valueFormatter,
}: {
  payload?: LegendPayloadItem[]
  valueFormatter?: (value: unknown) => React.ReactNode
}) {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
      {payload.map((entry, index) => {
        const { dataKey, value, color } = entry
        const key = dataKey ?? String(index)
        const configItem = config[key]
        const configColor = configItem?.color
        const swatchColor =
          color ??
          (typeof configColor === "string"
            ? configColor
            : configColor?.light) ??
          "var(--foreground)"

        return (
          <div
            key={`${key}-${index}`}
            className="flex items-center gap-1.5 text-xs"
          >
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: swatchColor }}
            />
            <span className="text-ds-text-muted">
              {configItem?.label ?? value}
            </span>
            {valueFormatter != null && (
              <span className="font-medium tabular-nums text-ds-text-plain">
                {valueFormatter(value)}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

export {
  ChartContainer,
  ChartTooltipContent,
  ChartLegendContent,
  useChart,
  resolveColors,
}