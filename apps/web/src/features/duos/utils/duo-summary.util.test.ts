import { QueueGroup } from '@toon/shared'
import { describe, expect, it } from 'vitest'

import { summarizeDuos } from '@/features/duos/utils/duo-summary.util'

describe('summarizeDuos', () => {
  const rows = [
    { playerId: 'a', partnerId: 'b', queueId: 420, games: 4, wins: 3, lastPlayedAt: '2026-11-01' },
    { playerId: 'a', partnerId: 'b', queueId: 450, games: 6, wins: 2, lastPlayedAt: '2026-11-20' },
    { playerId: 'a', partnerId: 'c', queueId: 420, games: 2, wins: 2, lastPlayedAt: null },
  ]

  it('merges queues of the same pair', () => {
    const [topPair] = summarizeDuos(rows, QueueGroup.ALL)
    expect(topPair).toEqual({
      playerId: 'a',
      partnerId: 'b',
      games: 10,
      wins: 5,
      winRate: 0.5,
      lastPlayedAt: '2026-11-20',
    })
  })

  it('filters by queue group', () => {
    const duos = summarizeDuos(rows, QueueGroup.RANKED_SOLO)
    expect(duos.map((duo) => [duo.partnerId, duo.games])).toEqual([
      ['b', 4],
      ['c', 2],
    ])
  })
})
