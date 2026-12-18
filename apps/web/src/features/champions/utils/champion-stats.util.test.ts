import { describe, expect, it } from 'vitest'

import { ChampionSort, buildChampionStats } from '@/features/champions/utils/champion-stats.util'
import { buildParticipation } from '@/test/factories'

describe('buildChampionStats', () => {
  const participations = [
    buildParticipation({ playerId: 'a', championName: 'Ezreal', isWin: true }),
    buildParticipation({ playerId: 'a', championName: 'Ezreal', isWin: true, matchId: 'm2' }),
    buildParticipation({ playerId: 'b', championName: 'Ezreal', isWin: false, matchId: 'm3' }),
    buildParticipation({ playerId: 'b', championName: 'Jinx', isWin: true, matchId: 'm4' }),
  ]

  it('sorts by games and lists who played each champion most', () => {
    const [ezreal, jinx] = buildChampionStats(participations)

    expect(ezreal?.championName).toBe('Ezreal')
    expect(ezreal?.stats.games).toBe(3)
    expect(ezreal?.playedBy.map((player) => [player.playerId, player.games])).toEqual([
      ['a', 2],
      ['b', 1],
    ])
    expect(ezreal?.bestPerformance).toEqual({ playerId: 'a', description: '2V em 2' })
    expect(jinx?.championName).toBe('Jinx')
  })

  it('prefers a pentakill as best performance', () => {
    const [jinx] = buildChampionStats([
      buildParticipation({
        playerId: 'b',
        championName: 'Jinx',
        pentakills: 1,
        gameStartAt: '2026-11-26T22:00:00.000Z',
      }),
    ])
    expect(jinx?.bestPerformance?.description).toMatch(/^penta em \d{2}\/11$/)
  })

  it('sorts by win rate when asked', () => {
    const [first] = buildChampionStats(participations, ChampionSort.WINS)
    expect(first?.championName).toBe('Jinx')
  })
})
