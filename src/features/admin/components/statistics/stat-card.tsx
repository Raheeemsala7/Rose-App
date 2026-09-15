import type { LucideIcon } from "lucide-react"

type StatCardVariant = "red" | "blue" | "purple" | "green"

type StatCardProps = {
  label: string
  value: string
  icon: LucideIcon
  variant?: StatCardVariant
}

const variantStyles: Record<
  StatCardVariant,
  { cardBg: string; iconBg: string; iconColor: string; valueColor: string }
> = {
  red: {
    cardBg: "bg-red-50 dark:bg-red-950/30",
    iconBg: "bg-red-100 dark:bg-red-900/50",
    iconColor: "text-red-600 dark:text-red-400",
    valueColor: "text-red-700 dark:text-red-300",
  },
  blue: {
    cardBg: "bg-blue-50 dark:bg-blue-950/30",
    iconBg: "bg-blue-100 dark:bg-blue-900/50",
    iconColor: "text-blue-600 dark:text-blue-400",
    valueColor: "text-blue-700 dark:text-blue-300",
  },
  purple: {
    cardBg: "bg-purple-50 dark:bg-purple-950/30",
    iconBg: "bg-purple-100 dark:bg-purple-900/50",
    iconColor: "text-purple-600 dark:text-purple-400",
    valueColor: "text-purple-700 dark:text-purple-300",
  },
  green: {
    cardBg: "bg-green-50 dark:bg-green-950/30",
    iconBg: "bg-green-100 dark:bg-green-900/50",
    iconColor: "text-green-600 dark:text-green-400",
    valueColor: "text-green-700 dark:text-green-300",
  },
}

export function StatCard({
  label,
  value,
  icon: Icon,
  variant = "blue",
}: StatCardProps) {
  const style = variantStyles[variant]

  return (
    <div
      className={`rounded-xl p-5 shadow-sm border border-ds-border-soft ${style.cardBg}`}
    >
      <div className="flex flex-row items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-sm text-ds-text-muted">{label}</span>
          <span
            className={`truncate text-2xl leading-tight font-semibold tracking-tight tabular-nums ${style.valueColor}`}
          >
            {value}
          </span>
        </div>
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${style.iconBg} ${style.iconColor}`}
        >
          <Icon className="size-6" aria-hidden />
        </span>
      </div>
    </div>
  )
}