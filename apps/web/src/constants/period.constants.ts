/** Time window applied to every statistic (selector on the home, profile and formations pages). */
export const StatsPeriod = {
  WEEK: '7d',
  MONTH: '30d',
  SEASON: 'temporada',
} as const

export type StatsPeriod = (typeof StatsPeriod)[keyof typeof StatsPeriod]

export const DEFAULT_PERIOD: StatsPeriod = StatsPeriod.MONTH

export const PERIOD_SEARCH_PARAM = 'periodo'

export const PERIOD_OPTIONS = [
  { value: StatsPeriod.WEEK, label: '7 dias' },
  { value: StatsPeriod.MONTH, label: '30 dias' },
  { value: StatsPeriod.SEASON, label: 'Temporada' },
] as const

/** Uppercase label used in page eyebrows, e.g. "30 DIAS". */
export const PERIOD_LABELS: Record<StatsPeriod, string> = {
  '7d': '7 dias',
  '30d': '30 dias',
  temporada: 'Temporada',
}

/**
 * Project decision: the season is the calendar year (local time). Riot does not expose the
 * season start through the API this project uses, so it is not read from anywhere.
 */
const SEASON_START_MONTH = 0

const DAYS_BY_PERIOD: Record<Exclude<StatsPeriod, 'temporada'>, number> = {
  '7d': 7,
  '30d': 30,
}

/** Minimum games for a friend to be ranked; scaled so a 7-day window is not always empty. */
export const MIN_RANKED_GAMES: Record<StatsPeriod, number> = {
  '7d': 5,
  '30d': 20,
  temporada: 20,
}

export function isStatsPeriod(value: string | null): value is StatsPeriod {
  return value === '7d' || value === '30d' || value === 'temporada'
}

/**
 * Start of the window, rounded down to local midnight so the query key (and the cache) stays
 * the same for the whole day.
 */
export function getPeriodStart(period: StatsPeriod, now: Date = new Date()): Date {
  if (period === StatsPeriod.SEASON) return new Date(now.getFullYear(), SEASON_START_MONTH, 1)
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  start.setDate(start.getDate() - DAYS_BY_PERIOD[period])
  return start
}

/** N days before `now`, at local midnight (used by fixed windows such as "last 8 weeks"). */
export function getDaysAgoStart(days: number, now: Date = new Date()): Date {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  start.setDate(start.getDate() - days)
  return start
}
