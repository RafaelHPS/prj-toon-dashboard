import { describe, expect, it } from 'vitest'

import { AugmentRarity } from '@/features/augments/types'
import {
  describeAugments,
  summarizeAugmentRarities,
} from '@/features/augments/utils/augment-rarity.util'
import { buildParticipation } from '@/test/factories'

import type { Augment } from '@/features/augments/types'

const catalog: ReadonlyMap<number, Augment> = new Map(
  [
    { riotAugmentId: 1, rarity: AugmentRarity.SILVER },
    { riotAugmentId: 2, rarity: AugmentRarity.GOLD },
    { riotAugmentId: 3, rarity: AugmentRarity.PRISMATIC },
  ].map((augment) => [
    augment.riotAugmentId,
    { ...augment, name: `Augment ${augment.riotAugmentId}`, iconPath: null },
  ]),
)

describe('summarizeAugmentRarities', () => {
  it('computes pick share and win rate per rarity, counting unknown augments apart', () => {
    const summary = summarizeAugmentRarities(
      [
        buildParticipation({ augmentIds: [1, 2, 2, 3], isWin: true }),
        buildParticipation({ augmentIds: [1, 1, 2, 99], isWin: false }),
      ],
      catalog,
    )

    expect(summary.knownPicks).toBe(7)
    expect(summary.unknownPicks).toBe(1)
    const prismatic = summary.shares.find((share) => share.rarity === AugmentRarity.PRISMATIC)
    expect(prismatic).toMatchObject({ picks: 1, winRate: 1 })
    const silver = summary.shares.find((share) => share.rarity === AugmentRarity.SILVER)
    expect(silver?.picks).toBe(3)
    expect(silver?.winRate).toBe(0.5)
  })
})

describe('describeAugments', () => {
  it('describes augments by rarity, rarest first', () => {
    expect(describeAugments([1, 2, 2, 3], catalog)).toBe(
      'Aumentos: 1 prismático, 2 de ouro, 1 de prata',
    )
    expect(describeAugments([99], catalog)).toBe('Aumentos: 1 sem raridade conhecida')
    expect(describeAugments([], catalog)).toBe('Sem aumentos registrados')
  })
})
