import { isQueueInGroup } from '@toon/shared'

import { summarizeBy } from '@/utils/stats.util'

import type { ChampionStatsRow } from '@/features/champions/types'
import type { StatSummary } from '@/types/stats.types'
import type { QueueGroup } from '@toon/shared'

export interface ChampionPlayerShare {
  playerId: string
  stats: StatSummary
}

export interface GroupChampionSummary {
  championName: string
  stats: StatSummary
  /** Friends who played it, most games first. */
  players: ChampionPlayerShare[]
}

export type ChampionSortKey = 'games' | 'winRate' | 'kda'

/** Aggregates champion rows of every friend for a queue filter. */
export function summarizeGroupChampions(
  rows: readonly ChampionStatsRow[],
  queueGroup: QueueGroup,
): GroupChampionSummary[] {
  const filtered = rows.filter((row) => isQueueInGroup(row.queueId, queueGroup))
  const byChampion = summarizeBy(filtered, (row) => row.championName)

  return [...byChampion].map(([championName, stats]) => {
    const championRows = filtered.filter((row) => row.championName === championName)
    const players = [...summarizeBy(championRows, (row) => row.playerId)]
      .map(([playerId, playerStats]) => ({ playerId, stats: playerStats }))
      .sort((first, second) => second.stats.games - first.stats.games)
    return { championName, stats, players }
  })
}

/** Sorts champions by the chosen column (ties broken by games). */
export function sortChampions(
  champions: readonly GroupChampionSummary[],
  sortKey: ChampionSortKey,
): GroupChampionSummary[] {
  return [...champions].sort(
    (first, second) =>
      second.stats[sortKey] - first.stats[sortKey] || second.stats.games - first.stats.games,
  )
}
