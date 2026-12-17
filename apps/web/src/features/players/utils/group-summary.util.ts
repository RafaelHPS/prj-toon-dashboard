import { getWinRate } from '@/utils/stats.util'

import type { GroupGame } from '@/features/matches/types'

/** "Playing as a group" means three or more friends on the same team (design). */
export const GROUP_PLAY_MIN_FRIENDS = 3

export interface WinStreak {
  wins: number
  startAt: string
  endAt: string
}

export interface GroupSummary {
  games: number
  wins: number
  losses: number
  winRate: number
  groupPlayGames: number
  groupPlayWinRate: number
  longestGroupStreak: WinStreak | undefined
}

/** Longest run of consecutive wins in chronological order. */
export function getLongestWinStreak(games: readonly GroupGame[]): WinStreak | undefined {
  const chronological = games.toSorted((a, b) => a.gameStartAt.localeCompare(b.gameStartAt))
  let best: WinStreak | undefined
  let current: WinStreak | undefined

  chronological.forEach((game) => {
    if (!game.isWin) {
      current = undefined
      return
    }
    current = current
      ? { ...current, wins: current.wins + 1, endAt: game.gameStartAt }
      : { wins: 1, startAt: game.gameStartAt, endAt: game.gameStartAt }
    if (!best || current.wins > best.wins) best = current
  })
  return best
}

/**
 * Group totals. Each group game (match + team) counts once, however many friends played it,
 * so "84 vitórias · 64 derrotas" are matches of the group, not participations.
 */
export function summarizeGroup(groupGames: readonly GroupGame[]): GroupSummary {
  const wins = groupGames.filter((game) => game.isWin).length
  const groupPlay = groupGames.filter((game) => game.members.length >= GROUP_PLAY_MIN_FRIENDS)
  const groupPlayWins = groupPlay.filter((game) => game.isWin).length

  return {
    games: groupGames.length,
    wins,
    losses: groupGames.length - wins,
    winRate: getWinRate(wins, groupGames.length),
    groupPlayGames: groupPlay.length,
    groupPlayWinRate: getWinRate(groupPlayWins, groupPlay.length),
    longestGroupStreak: getLongestWinStreak(groupPlay),
  }
}
