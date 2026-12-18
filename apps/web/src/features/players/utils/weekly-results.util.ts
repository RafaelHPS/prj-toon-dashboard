import type { FriendParticipation } from '@/features/matches/types'

export const WEEKLY_CHART_WEEKS = 8
const DAYS_PER_WEEK = 7
const MONDAY = 1

export interface WeeklyResult {
  /** Monday of the week, local midnight. */
  weekStart: Date
  wins: number
  losses: number
}

/** Monday 00:00 (local) of the week containing `date`. */
export function getWeekStart(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const daysSinceMonday = (start.getDay() - MONDAY + DAYS_PER_WEEK) % DAYS_PER_WEEK
  start.setDate(start.getDate() - daysSinceMonday)
  return start
}

/** Wins and losses of the last N weeks (oldest first), including empty weeks. */
export function getWeeklyResults(
  participations: readonly FriendParticipation[],
  now: Date = new Date(),
  weeks: number = WEEKLY_CHART_WEEKS,
): WeeklyResult[] {
  const currentWeek = getWeekStart(now)
  const buckets = Array.from({ length: weeks }, (_, index): WeeklyResult => {
    const weekStart = new Date(currentWeek)
    weekStart.setDate(weekStart.getDate() - (weeks - 1 - index) * DAYS_PER_WEEK)
    return { weekStart, wins: 0, losses: 0 }
  })
  const bucketByTime = new Map(buckets.map((bucket) => [bucket.weekStart.getTime(), bucket]))

  participations.forEach((row) => {
    const bucket = bucketByTime.get(getWeekStart(new Date(row.gameStartAt)).getTime())
    if (!bucket) return
    if (row.isWin) bucket.wins += 1
    else bucket.losses += 1
  })
  return buckets
}
