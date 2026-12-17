const LOCALE = 'pt-BR'

const percentFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'percent',
  maximumFractionDigits: 0,
})
const decimalFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const twoDecimalsFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const compactFormatter = new Intl.NumberFormat(LOCALE, {
  notation: 'compact',
  maximumFractionDigits: 1,
})
const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'short',
  timeStyle: 'short',
})
const relativeFormatter = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })

const RELATIVE_UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
]

/** 0.5342 → "53%" */
export function formatPercent(ratio: number): string {
  return percentFormatter.format(ratio)
}

/** 3.456 → "3,46" */
export function formatKda(kda: number): string {
  return twoDecimalsFormatter.format(kda)
}

/** 6.25 → "6,3" */
export function formatDecimal(value: number): string {
  return decimalFormatter.format(value)
}

/** 24500 → "24,5 mil" */
export function formatCompactNumber(value: number): string {
  return compactFormatter.format(value)
}

/** 1845 → "30:45" */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.floor(totalSeconds % 60)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/** ISO timestamp → "29/11/2026, 14:30" */
export function formatDateTime(isoDate: string): string {
  return dateTimeFormatter.format(new Date(isoDate))
}

/** ISO timestamp → "há 3 horas" (relative to `now`). */
export function formatRelativeTime(isoDate: string, now: Date = new Date()): string {
  const diffSeconds = (new Date(isoDate).getTime() - now.getTime()) / 1000
  const unit = RELATIVE_UNITS.find(([, unitSeconds]) => Math.abs(diffSeconds) >= unitSeconds)
  if (!unit) return 'agora mesmo'
  const [unitName, unitSeconds] = unit
  return relativeFormatter.format(Math.round(diffSeconds / unitSeconds), unitName)
}
