"use client"

import { AlertTriangle, RefreshCw } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/src/shared/components/ui/button"

export default function AdminError({ reset }: { reset: () => void }) {
  const t = useTranslations("dashboard.state")

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-ds-base bg-ds-danger-faint text-ds-text-danger">
        <AlertTriangle className="size-6" aria-hidden />
      </span>
      <div className="space-y-1">
        <h1 className="text-base font-semibold text-ds-text-plain">
          {t("errorTitle")}
        </h1>
        <p className="max-w-sm text-sm text-ds-text-muted">
          {t("errorMessage")}
        </p>
      </div>
      <Button
        variant="outline"
        onClick={() => {
          reset()
        }}
      >
        <RefreshCw className="size-4" aria-hidden />
        {t("retry")}
      </Button>
    </div>
  )
}