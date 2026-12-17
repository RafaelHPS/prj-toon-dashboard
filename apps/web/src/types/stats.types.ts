/** The counters every statistic is derived from (one participation or a sum of them). */
export interface StatTotals {
  games: number
  wins: number
  kills: number
  deaths: number
  assists: number
  damageToChampions: number
  durationSeconds: number
}

/** Ratios derived from {@link StatTotals} for display. */
export interface StatSummary extends StatTotals {
  losses: number
  winRate: number
  kda: number
  damagePerMinute: number
  averageKills: number
  averageDeaths: number
  averageAssists: number
}
