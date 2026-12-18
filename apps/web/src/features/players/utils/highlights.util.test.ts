import { describe, expect, it } from 'vitest'

import { getHighlights } from '@/features/players/utils/highlights.util'
import { buildParticipation } from '@/test/factories'

describe('getHighlights', () => {
  it('picks the top friend of each highlight', () => {
    const participations = [
      ...Array.from({ length: 6 }, (_, index) =>
        buildParticipation({ playerId: 'a', matchId: `a${index}`, isWin: index < 4 }),
      ),
      ...Array.from({ length: 2 }, (_, index) =>
        buildParticipation({ playerId: 'b', matchId: `b${index}`, isWin: true, pentakills: 1 }),
      ),
      buildParticipation({ playerId: 'b', damageToChampions: 90_000, championName: 'Jinx' }),
    ]

    const highlights = getHighlights(participations)

    expect(highlights.mostGames).toMatchObject({ playerId: 'a', value: 6 })
    // b has 100% but only 3 games, below the minimum.
    expect(highlights.bestWinRate).toMatchObject({ playerId: 'a', games: 6 })
    expect(highlights.maxDamage).toEqual({ playerId: 'b', damage: 90_000, championName: 'Jinx' })
    expect(highlights.mostPentakills).toMatchObject({ playerId: 'b', value: 2 })
  })

  it('returns empty highlights without data', () => {
    expect(getHighlights([])).toEqual({
      mostGames: undefined,
      bestWinRate: undefined,
      maxDamage: undefined,
      mostPentakills: undefined,
    })
  })
})
