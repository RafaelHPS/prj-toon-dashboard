import { getWinRate } from '@/utils/stats.util'

import type { Formation, FormationSize } from '@/features/formations/types'
import type { GroupGame } from '@/features/matches/types'

export const FORMATION_SIZES: readonly FormationSize[] = [2, 3, 4, 5]

/** Minimum games together to enter the formation ranking (design: 15 / 8 / 5 / 3). */
export const MIN_FORMATION_GAMES: Record<FormationSize, number> = { 2: 15, 3: 8, 4: 5, 5: 3 }

export const FORMATION_RANKING_SIZE = 10

/** A player's partner needs this many games together before it counts as "best". */
export const MIN_PARTNER_GAMES = 5

/** All k-element combinations of a sorted list (k ≤ 5, so the count stays tiny). */
export function getCombinations<T>(items: readonly T[], size: number): T[][] {
  if (size === 0) return [[]]
  return items.flatMap((item, index) =>
    getCombinations(items.slice(index + 1), size - 1).map((rest) => [item, ...rest]),
  )
}

function isFormationSize(size: number): size is FormationSize {
  return size >= 2 && size <= 5
}

/**
 * Every set of 2–5 friends that played on the same team, with games and wins.
 * A trio game also counts for each of its three duos: "others could be there too".
 */
export function buildFormations(groupGames: readonly GroupGame[]): Formation[] {
  const tally = new Map<string, { playerIds: string[]; games: number; wins: number }>()

  groupGames.forEach((game) => {
    const playerIds = game.members.map((member) => member.playerId)
    FORMATION_SIZES.forEach((size) => {
      getCombinations(playerIds, size).forEach((combination) => {
        const key = combination.join('|')
        const entry = tally.get(key) ?? { playerIds: combination, games: 0, wins: 0 }
        entry.games += 1
        if (game.isWin) entry.wins += 1
        tally.set(key, entry)
      })
    })
  })

  return [...tally.values()].flatMap(({ playerIds, games, wins }) => {
    const size = playerIds.length
    if (!isFormationSize(size)) return []
    return [
      { playerIds, size, games, wins, losses: games - wins, winRate: getWinRate(wins, games) },
    ]
  })
}

/** Best win rate first; ties go to the formation with more games. */
export function compareFormations(first: Formation, second: Formation): number {
  return second.winRate - first.winRate || second.games - first.games
}

export interface FormationRanking {
  ranked: Formation[]
  /** Formations of this size left out (too few games or below the top N). */
  excludedCount: number
}

export function rankFormations(
  formations: readonly Formation[],
  size: FormationSize,
): FormationRanking {
  const ofSize = formations.filter((formation) => formation.size === size)
  const ranked = ofSize
    .filter((formation) => formation.games >= MIN_FORMATION_GAMES[size])
    .sort(compareFormations)
    .slice(0, FORMATION_RANKING_SIZE)
  return { ranked, excludedCount: ofSize.length - ranked.length }
}

/** Best qualified formation of a size, if any. */
export function getBestFormation(
  formations: readonly Formation[],
  size: FormationSize,
): Formation | undefined {
  return rankFormations(formations, size).ranked[0]
}

/** Duos that include the player, best first, with the partner id (no minimum of games). */
export interface Partner {
  partnerId: string
  formation: Formation
  /** At least MIN_PARTNER_GAMES together, so the win rate means something. */
  hasEnoughGames: boolean
}

/** Partners with enough games first (best win rate first), then the rest. */
export function getPartners(formations: readonly Formation[], playerId: string): Partner[] {
  return formations
    .filter((formation) => formation.size === 2 && formation.playerIds.includes(playerId))
    .map((formation) => ({
      partnerId: formation.playerIds.find((id) => id !== playerId) ?? '',
      formation,
      hasEnoughGames: formation.games >= MIN_PARTNER_GAMES,
    }))
    .filter((partner) => partner.partnerId !== '')
    .sort(
      (first, second) =>
        Number(second.hasEnoughGames) - Number(first.hasEnoughGames) ||
        compareFormations(first.formation, second.formation),
    )
}

/** Looks up the duo of two players regardless of order. */
export function findDuo(
  formations: readonly Formation[],
  firstId: string,
  secondId: string,
): Formation | undefined {
  const key = [firstId, secondId].sort().join('|')
  return formations.find(
    (formation) => formation.size === 2 && formation.playerIds.join('|') === key,
  )
}
