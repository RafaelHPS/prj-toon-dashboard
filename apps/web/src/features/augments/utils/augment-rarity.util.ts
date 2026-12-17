import { AugmentRarity } from '@/features/augments/types'
import { getWinRate } from '@/utils/stats.util'

import type { Augment } from '@/features/augments/types'
import type { FriendParticipation } from '@/features/matches/types'

export const AUGMENT_RARITY_ORDER: readonly AugmentRarity[] = [
  AugmentRarity.SILVER,
  AugmentRarity.GOLD,
  AugmentRarity.PRISMATIC,
]

export const AUGMENT_RARITY_LABELS: Record<AugmentRarity, string> = {
  SILVER: 'Prata',
  GOLD: 'Ouro',
  PRISMATIC: 'Prismático',
}

/** Lowercase labels used inside sentences ("2 de ouro, 1 prismático"). */
const RARITY_COUNT_LABELS: Record<AugmentRarity, [singular: string, plural: string]> = {
  SILVER: ['de prata', 'de prata'],
  GOLD: ['de ouro', 'de ouro'],
  PRISMATIC: ['prismático', 'prismáticos'],
}

export interface RarityShare {
  rarity: AugmentRarity
  picks: number
  /** Share of all picks with a known rarity. */
  pickShare: number
  /** Win rate of the games where at least one augment of this rarity was picked. */
  winRate: number
}

export interface AugmentRaritySummary {
  shares: RarityShare[]
  knownPicks: number
  /** Picks whose augment is missing from the catalog or has no rarity yet. */
  unknownPicks: number
}

export function getAugmentRarity(
  augmentId: number,
  augmentsById: ReadonlyMap<number, Augment>,
): AugmentRarity | null {
  return augmentsById.get(augmentId)?.rarity ?? null
}

/** Share of picks and win rate per rarity (profile card "Aumentos por raridade"). */
export function summarizeAugmentRarities(
  participations: readonly FriendParticipation[],
  augmentsById: ReadonlyMap<number, Augment>,
): AugmentRaritySummary {
  const tally = new Map(
    AUGMENT_RARITY_ORDER.map((rarity) => [rarity, { picks: 0, games: 0, wins: 0 }]),
  )
  let unknownPicks = 0

  participations.forEach((row) => {
    const raritiesInGame = new Set<AugmentRarity>()
    row.augmentIds.forEach((augmentId) => {
      const rarity = getAugmentRarity(augmentId, augmentsById)
      const entry = rarity ? tally.get(rarity) : undefined
      if (!rarity || !entry) {
        unknownPicks += 1
        return
      }
      entry.picks += 1
      raritiesInGame.add(rarity)
    })
    raritiesInGame.forEach((rarity) => {
      const entry = tally.get(rarity)
      if (!entry) return
      entry.games += 1
      if (row.isWin) entry.wins += 1
    })
  })

  const knownPicks = [...tally.values()].reduce((total, entry) => total + entry.picks, 0)
  return {
    shares: AUGMENT_RARITY_ORDER.map((rarity) => {
      const entry = tally.get(rarity) ?? { picks: 0, games: 0, wins: 0 }
      return {
        rarity,
        picks: entry.picks,
        pickShare: getWinRate(entry.picks, knownPicks),
        winRate: getWinRate(entry.wins, entry.games),
      }
    }),
    knownPicks,
    unknownPicks,
  }
}

/** Screen-reader sentence for a set of augments: "Aumentos: 1 prismático, 2 de ouro, 1 de prata". */
export function describeAugments(
  augmentIds: readonly number[],
  augmentsById: ReadonlyMap<number, Augment>,
): string {
  if (augmentIds.length === 0) return 'Sem aumentos registrados'
  const counts = new Map<AugmentRarity | null, number>()
  augmentIds.forEach((augmentId) => {
    const rarity = getAugmentRarity(augmentId, augmentsById)
    counts.set(rarity, (counts.get(rarity) ?? 0) + 1)
  })
  const parts = [...AUGMENT_RARITY_ORDER].reverse().flatMap((rarity) => {
    const count = counts.get(rarity) ?? 0
    if (count === 0) return []
    const [singular, plural] = RARITY_COUNT_LABELS[rarity]
    return [`${count} ${count === 1 ? singular : plural}`]
  })
  const unknown = counts.get(null) ?? 0
  if (unknown > 0) parts.push(`${unknown} sem raridade conhecida`)
  return `Aumentos: ${parts.join(', ')}`
}
