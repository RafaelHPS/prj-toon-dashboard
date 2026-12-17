/** Raw summed counters for a set of games (one queue, one champion…). Ratios are derived later. */
export interface StatTotals {
  games: number
  wins: number
  kills: number
  deaths: number
  assists: number
  creepScore: number
  durationSeconds: number
}

/** Ratios derived from {@link StatTotals} for display. */
export interface StatSummary extends StatTotals {
  losses: number
  winRate: number
  kda: number
  creepScorePerMinute: number
  averageKills: number
  averageDeaths: number
  averageAssists: number
}
