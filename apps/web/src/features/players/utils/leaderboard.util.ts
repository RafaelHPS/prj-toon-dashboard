import { isQueueInGroup } from '@toon/shared'

import { getRankScore } from '@/utils/rank.util'
import { summarizeStats, sumStatTotals } from '@/utils/stats.util'

import type { ChampionStatsRow } from '@/features/champions/types'
import type { Player, PlayerQueueStats, PlayerRank } from '@/features/players/types'
import type { StatSummary } from '@/types/stats.types'
import type { QueueGroup } from '@toon/shared'

export interface LeaderboardEntry {
  player: Player
  soloRank: PlayerRank | undefined
  flexRank: PlayerRank | undefined
  stats: StatSummary
  mainChampionName: string | undefined
}

export interface BuildLeaderboardParams {
  players: readonly Player[]
  queueStats: readonly PlayerQueueStats[]
  ranks: readonly PlayerRank[]
  championStats: readonly ChampionStatsRow[]
  queueGroup: QueueGroup
}

/**
 * Combines players, ranks and stats into leaderboard rows, sorted by Solo/Duo rank
 * (unranked last), then by win rate.
 */
export function buildLeaderboard(params: BuildLeaderboardParams): LeaderboardEntry[] {
  const { players, queueStats, ranks, championStats, queueGroup } = params
  const entries = players.map((player): LeaderboardEntry => {
    const playerRows = queueStats.filter(
      (row) => row.playerId === player.id && isQueueInGroup(row.queueId, queueGroup),
    )
    return {
      player,
      soloRank: findRank(ranks, player.id, 'RANKED_SOLO_5x5'),
      flexRank: findRank(ranks, player.id, 'RANKED_FLEX_SR'),
      stats: summarizeStats(sumStatTotals(playerRows)),
      mainChampionName: findMainChampion(championStats, player.id, queueGroup),
    }
  })
  return entries.sort(compareEntries)
}

function findRank(
  ranks: readonly PlayerRank[],
  playerId: string,
  queueType: PlayerRank['queueType'],
): PlayerRank | undefined {
  return ranks.find((rank) => rank.playerId === playerId && rank.queueType === queueType)
}

function findMainChampion(
  championStats: readonly ChampionStatsRow[],
  playerId: string,
  queueGroup: QueueGroup,
): string | undefined {
  const gamesByChampion = new Map<string, number>()
  championStats
    .filter((row) => row.playerId === playerId && isQueueInGroup(row.queueId, queueGroup))
    .forEach((row) => {
      gamesByChampion.set(
        row.championName,
        (gamesByChampion.get(row.championName) ?? 0) + row.games,
      )
    })
  const [mainChampion] = [...gamesByChampion].sort((first, second) => second[1] - first[1])
  return mainChampion?.[0]
}

function compareEntries(first: LeaderboardEntry, second: LeaderboardEntry): number {
  const scoreDifference = getEntryRankScore(second) - getEntryRankScore(first)
  if (scoreDifference !== 0) return scoreDifference
  return second.stats.winRate - first.stats.winRate
}

function getEntryRankScore(entry: LeaderboardEntry): number {
  return entry.soloRank ? getRankScore(entry.soloRank) : -1
}
