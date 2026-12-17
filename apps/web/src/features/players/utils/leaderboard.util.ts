import { getPlayerParticipations } from '@/features/matches/utils/group-games.util'
import { groupBy, summarizeParticipations } from '@/utils/stats.util'

import type { FriendParticipation } from '@/features/matches/types'
import type { Player } from '@/features/players/types'
import type { StatSummary } from '@/types/stats.types'

export const LeaderboardSort = {
  WINS: 'WINS',
  KDA: 'KDA',
  DAMAGE: 'DAMAGE',
} as const

export type LeaderboardSort = (typeof LeaderboardSort)[keyof typeof LeaderboardSort]

export const LEADERBOARD_SORT_OPTIONS = [
  { value: LeaderboardSort.WINS, label: 'Vitórias' },
  { value: LeaderboardSort.KDA, label: 'KDA' },
  { value: LeaderboardSort.DAMAGE, label: 'Dano' },
] as const

const RECENT_FORM_SIZE = 5

export interface MostPlayedChampion {
  championName: string
  games: number
}

export interface LeaderboardEntry {
  player: Player
  stats: StatSummary
  mostPlayed: MostPlayedChampion | undefined
  /** Last results, most recent first. */
  recentForm: boolean[]
  lastPlayedAt: string | undefined
  /** False when the friend has fewer games than the minimum: listed after the ranked ones. */
  isRanked: boolean
}

const SORT_VALUE: Record<LeaderboardSort, (stats: StatSummary) => number> = {
  WINS: (stats) => stats.winRate,
  KDA: (stats) => stats.kda,
  DAMAGE: (stats) => stats.damagePerMinute,
}

/** Champion with the most games (ties: the one played most recently, first in the list). */
export function getMostPlayedChampion(
  participations: readonly FriendParticipation[],
): MostPlayedChampion | undefined {
  const byChampion = groupBy(participations, (row) => row.championName)
  let best: MostPlayedChampion | undefined
  byChampion.forEach((rows, championName) => {
    if (!best || rows.length > best.games) best = { championName, games: rows.length }
  })
  return best
}

interface BuildLeaderboardParams {
  players: readonly Player[]
  participations: readonly FriendParticipation[]
  sortBy: LeaderboardSort
  minGames: number
}

/** Ranking of the group: qualified friends sorted by the chosen metric, then the others. */
export function buildLeaderboard({
  players,
  participations,
  sortBy,
  minGames,
}: BuildLeaderboardParams): LeaderboardEntry[] {
  const getValue = SORT_VALUE[sortBy]
  return players
    .map((player): LeaderboardEntry => {
      const rows = getPlayerParticipations(participations, player.id)
      const stats = summarizeParticipations(rows)
      return {
        player,
        stats,
        mostPlayed: getMostPlayedChampion(rows),
        recentForm: rows.slice(0, RECENT_FORM_SIZE).map((row) => row.isWin),
        lastPlayedAt: rows[0]?.gameStartAt,
        isRanked: stats.games >= minGames,
      }
    })
    .sort(
      (first, second) =>
        Number(second.isRanked) - Number(first.isRanked) ||
        getValue(second.stats) - getValue(first.stats) ||
        second.stats.games - first.stats.games,
    )
}
