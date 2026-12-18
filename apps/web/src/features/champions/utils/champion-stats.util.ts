import { formatShortDate } from '@/utils/format.util'
import { groupBy, summarizeParticipations } from '@/utils/stats.util'

import type { FriendParticipation } from '@/features/matches/types'
import type { StatSummary } from '@/types/stats.types'

export const ChampionSort = {
  GAMES: 'GAMES',
  WINS: 'WINS',
  KDA: 'KDA',
} as const

export type ChampionSort = (typeof ChampionSort)[keyof typeof ChampionSort]

export const CHAMPION_SORT_OPTIONS = [
  { value: ChampionSort.GAMES, label: 'Jogos' },
  { value: ChampionSort.WINS, label: 'Vitórias' },
  { value: ChampionSort.KDA, label: 'KDA' },
] as const

const TOP_PLAYERS_PER_CHAMPION = 3

export interface ChampionPlayer {
  playerId: string
  games: number
  wins: number
}

export interface ChampionStats {
  championName: string
  stats: StatSummary
  /** Friends who played it most, up to three. */
  playedBy: ChampionPlayer[]
  /** Best showing: a pentakill when there is one, otherwise the friend with most wins. */
  bestPerformance: { playerId: string; description: string } | undefined
}

const SORT_VALUE: Record<ChampionSort, (stats: StatSummary) => number> = {
  GAMES: (stats) => stats.games,
  WINS: (stats) => stats.winRate,
  KDA: (stats) => stats.kda,
}

function getBestPerformance(
  rows: readonly FriendParticipation[],
  playedBy: readonly ChampionPlayer[],
): ChampionStats['bestPerformance'] {
  const penta = rows
    .filter((row) => row.pentakills > 0)
    .sort((first, second) => second.gameStartAt.localeCompare(first.gameStartAt))[0]
  if (penta) {
    return {
      playerId: penta.playerId,
      description: `penta em ${formatShortDate(penta.gameStartAt)}`,
    }
  }
  const mostWins = playedBy.toSorted((first, second) => second.wins - first.wins)[0]
  if (!mostWins || mostWins.wins === 0) return undefined
  return { playerId: mostWins.playerId, description: `${mostWins.wins}V em ${mostWins.games}` }
}

/** Champion table: every champion the friends got, with who played it most. */
export function buildChampionStats(
  participations: readonly FriendParticipation[],
  sortBy: ChampionSort = ChampionSort.GAMES,
): ChampionStats[] {
  const getValue = SORT_VALUE[sortBy]
  return [...groupBy(participations, (row) => row.championName)]
    .map(([championName, rows]): ChampionStats => {
      const playedBy = [...groupBy(rows, (row) => row.playerId)]
        .map(([playerId, playerRows]) => ({
          playerId,
          games: playerRows.length,
          wins: playerRows.filter((row) => row.isWin).length,
        }))
        .sort((first, second) => second.games - first.games || second.wins - first.wins)
      return {
        championName,
        stats: summarizeParticipations(rows),
        playedBy: playedBy.slice(0, TOP_PLAYERS_PER_CHAMPION),
        bestPerformance: getBestPerformance(rows, playedBy),
      }
    })
    .sort(
      (first, second) =>
        getValue(second.stats) - getValue(first.stats) ||
        second.stats.games - first.stats.games ||
        first.championName.localeCompare(second.championName),
    )
}
