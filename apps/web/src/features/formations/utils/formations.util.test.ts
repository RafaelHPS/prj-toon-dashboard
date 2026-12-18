import { describe, expect, it } from 'vitest'

import {
  buildFormations,
  findDuo,
  getCombinations,
  getPartners,
  rankFormations,
} from '@/features/formations/utils/formations.util'
import { toGroupGames } from '@/features/matches/utils/group-games.util'
import { buildGroupMatch } from '@/test/factories'

import type { FriendParticipation } from '@/features/matches/types'

function games(
  count: number,
  playerIds: string[],
  wins: number,
  prefix: string,
): FriendParticipation[] {
  return Array.from({ length: count }, (_, index) =>
    buildGroupMatch({ matchId: `${prefix}${index}`, playerIds, isWin: index < wins }),
  ).flat()
}

describe('getCombinations', () => {
  it('lists every subset of the given size', () => {
    expect(getCombinations(['a', 'b', 'c'], 2)).toEqual([
      ['a', 'b'],
      ['a', 'c'],
      ['b', 'c'],
    ])
  })
})

describe('buildFormations', () => {
  it('counts a trio game for the trio and for each of its duos', () => {
    const formations = buildFormations(
      toGroupGames(buildGroupMatch({ matchId: 'm', playerIds: ['a', 'b', 'c'], isWin: true })),
    )
    expect(formations.filter((formation) => formation.size === 2)).toHaveLength(3)
    expect(formations.find((formation) => formation.size === 3)).toMatchObject({
      playerIds: ['a', 'b', 'c'],
      games: 1,
      wins: 1,
    })
  })

  it('ignores games played without other friends', () => {
    const formations = buildFormations(
      toGroupGames(buildGroupMatch({ matchId: 'solo', playerIds: ['a'], isWin: true })),
    )
    expect(formations).toEqual([])
  })
})

describe('rankFormations', () => {
  it('applies the minimum of games and sorts by win rate', () => {
    const participations = [
      ...games(15, ['a', 'b'], 9, 'ab'),
      ...games(20, ['a', 'c'], 14, 'ac'),
      ...games(10, ['b', 'c'], 10, 'bc'),
    ]
    const formations = buildFormations(toGroupGames(participations))

    const { ranked, excludedCount } = rankFormations(formations, 2)

    expect(ranked.map((formation) => formation.playerIds)).toEqual([
      ['a', 'c'],
      ['a', 'b'],
    ])
    expect(excludedCount).toBe(1)
  })
})

describe('partners and duo lookup', () => {
  it('finds the duo in any order and lists partners best first', () => {
    const formations = buildFormations(
      toGroupGames([...games(4, ['a', 'b'], 1, 'ab'), ...games(4, ['a', 'c'], 3, 'ac')]),
    )
    expect(findDuo(formations, 'b', 'a')?.games).toBe(4)
    expect(getPartners(formations, 'a').map((partner) => partner.partnerId)).toEqual(['c', 'b'])
  })

  it('puts partners with too few games after the reliable ones', () => {
    const formations = buildFormations(
      toGroupGames([...games(6, ['a', 'b'], 3, 'ab'), ...games(2, ['a', 'c'], 2, 'ac')]),
    )
    const partners = getPartners(formations, 'a')
    expect(partners.map((partner) => [partner.partnerId, partner.hasEnoughGames])).toEqual([
      ['b', true],
      ['c', false],
    ])
  })
})
