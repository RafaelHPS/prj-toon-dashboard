import type { FriendParticipation } from '@/features/matches/types'
import type { StatSummary, StatTotals } from '@/types/stats.types'

const EMPTY_TOTALS: StatTotals = {
  games: 0,
  wins: 0,
  kills: 0,
  deaths: 0,
  assists: 0,
  damageToChampions: 0,
  durationSeconds: 0,
}

/** Adds up the counters of several participations. */
export function sumParticipations(rows: readonly FriendParticipation[]): StatTotals {
  return rows.reduce<StatTotals>(
    (totals, row) => ({
      games: totals.games + 1,
      wins: totals.wins + (row.isWin ? 1 : 0),
      kills: totals.kills + row.kills,
      deaths: totals.deaths + row.deaths,
      assists: totals.assists + row.assists,
      damageToChampions: totals.damageToChampions + row.damageToChampions,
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
  const { games, wins, kills, deaths, assists, damageToChampions, durationSeconds } = totals
  const minutes = durationSeconds / 60
  return {
    ...totals,
    losses: games - wins,
    winRate: games === 0 ? 0 : wins / games,
    kda: games === 0 ? 0 : (kills + assists) / Math.max(deaths, 1),
    damagePerMinute: minutes === 0 ? 0 : damageToChampions / minutes,
    averageKills: games === 0 ? 0 : kills / games,
    averageDeaths: games === 0 ? 0 : deaths / games,
    averageAssists: games === 0 ? 0 : assists / games,
  }
}

/** Shortcut: summary of a list of participations. */
export function summarizeParticipations(rows: readonly FriendParticipation[]): StatSummary {
  return summarizeStats(sumParticipations(rows))
}

/** Groups items by a key, keeping insertion order. */
export function groupBy<T, K>(items: readonly T[], getKey: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>()
  items.forEach((item) => {
    const key = getKey(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  })
  return groups
}

/** Win rate of a wins/games pair (0 for no games). */
export function getWinRate(wins: number, games: number): number {
  return games === 0 ? 0 : wins / games
}
