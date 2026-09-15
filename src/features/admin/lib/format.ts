function numberFormatOptions(locale: string) {
  return {
    numberingSystem: locale === "ar" ? "arab" : "latn",
  }
}

export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, numberFormatOptions(locale)).format(value)
}

export function formatCompact(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    ...numberFormatOptions(locale),
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatCurrency(
  value: number,
  currency: string,
  locale: string
): string {
  try {
    return new Intl.NumberFormat(locale, {
      ...numberFormatOptions(locale),
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
    }).format(value)
  } catch {
    // Unknown or loosely-specified currency code — fall back to number + code.
    return `${formatNumber(value, locale)} ${currency}`
  }
}