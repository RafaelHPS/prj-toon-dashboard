import { groupBy, getWinRate } from '@/utils/stats.util'

import type { FriendParticipation } from '@/features/matches/types'

/** Minimum games for the "highest win rate" highlight, so one lucky game does not win it. */
export const HIGHLIGHT_MIN_GAMES = 5

export interface PlayerHighlight {
  playerId: string
  value: number
  games: number
}

export interface DamageHighlight {
  playerId: string
  damage: number
  championName: string
}

export interface WeeklyHighlights {
  mostGames: PlayerHighlight | undefined
  bestWinRate: PlayerHighlight | undefined
  maxDamage: DamageHighlight | undefined
  mostPentakills: PlayerHighlight | undefined
}

function pickMax<T>(items: readonly T[], getValue: (item: T) => number): T | undefined {
  return items.reduce<T | undefined>(
    (best, item) => (best === undefined || getValue(item) > getValue(best) ? item : best),
    undefined,
  )
}

/** Highlights of a set of participations (the home uses the last 7 days). */
export function getHighlights(participations: readonly FriendParticipation[]): WeeklyHighlights {
  const perPlayer = [...groupBy(participations, (row) => row.playerId)].map(([playerId, rows]) => ({
    playerId,
    games: rows.length,
    winRate: getWinRate(rows.filter((row) => row.isWin).length, rows.length),
    pentakills: rows.reduce((total, row) => total + row.pentakills, 0),
  }))
  const mostGames = pickMax(perPlayer, (entry) => entry.games)
  const bestWinRate = pickMax(
    perPlayer.filter((entry) => entry.games >= HIGHLIGHT_MIN_GAMES),
    (entry) => entry.winRate,
  )
  const mostPentakills = pickMax(
    perPlayer.filter((entry) => entry.pentakills > 0),
    (entry) => entry.pentakills,
  )
  const maxDamage = pickMax(participations, (row) => row.damageToChampions)

  return {
    mostGames: mostGames && {
      playerId: mostGames.playerId,
      value: mostGames.games,
      games: mostGames.games,
    },
    bestWinRate: bestWinRate && {
      playerId: bestWinRate.playerId,
      value: bestWinRate.winRate,
      games: bestWinRate.games,
    },
    maxDamage: maxDamage && {
      playerId: maxDamage.playerId,
      damage: maxDamage.damageToChampions,
      championName: maxDamage.championName,
    },
    mostPentakills: mostPentakills && {
      playerId: mostPentakills.playerId,
      value: mostPentakills.pentakills,
      games: mostPentakills.games,
    },
  }
}
