import type { StatSummary, StatTotals } from '@/types/stats.types'

const EMPTY_TOTALS: StatTotals = {
  games: 0,
  wins: 0,
  kills: 0,
  deaths: 0,
  assists: 0,
  creepScore: 0,
  durationSeconds: 0,
}

/** Adds up counters of several rows (e.g. all queues of a player). */
export function sumStatTotals(rows: readonly StatTotals[]): StatTotals {
  return rows.reduce<StatTotals>(
    (totals, row) => ({
      games: totals.games + row.games,
      wins: totals.wins + row.wins,
      kills: totals.kills + row.kills,
      deaths: totals.deaths + row.deaths,
      assists: totals.assists + row.assists,
      creepScore: totals.creepScore + row.creepScore,
      durationSeconds: totals.durationSeconds + row.durationSeconds,
    }),
    EMPTY_TOTALS,
  )
}

/**
 * Derives display ratios from summed counters.
 * KDA uses max(deaths, 1) so a deathless game yields (K+A) instead of Infinity, like op.gg.
 */
export function summarizeStats(totals: StatTotals): StatSummary {
  const { games, wins, kills, deaths, assists, creepScore, durationSeconds } = totals
  const minutes = durationSeconds / 60
  return {
    ...totals,
    losses: games - wins,
    winRate: games === 0 ? 0 : wins / games,
    kda: games === 0 ? 0 : (kills + assists) / Math.max(deaths, 1),
    creepScorePerMinute: minutes === 0 ? 0 : creepScore / minutes,
    averageKills: games === 0 ? 0 : kills / games,
    averageDeaths: games === 0 ? 0 : deaths / games,
    averageAssists: games === 0 ? 0 : assists / games,
  }
}

/** Groups rows by a key and returns the summarized stats of each group. */
export function summarizeBy<T extends StatTotals, K>(
  rows: readonly T[],
  getKey: (row: T) => K,
): Map<K, StatSummary> {
  const groups = new Map<K, T[]>()
  rows.forEach((row) => {
    const key = getKey(row)
    groups.set(key, [...(groups.get(key) ?? []), row])
  })
  return new Map(
    [...groups].map(([key, groupRows]) => [key, summarizeStats(sumStatTotals(groupRows))]),
  )
}
