import { QueueGroup } from '@toon/shared'
import { describe, expect, it } from 'vitest'

import {
  sortChampions,
  summarizeGroupChampions,
} from '@/features/champions/utils/champion-summary.util'

import type { ChampionStatsRow } from '@/features/champions/types'

const row = (overrides: Partial<ChampionStatsRow>): ChampionStatsRow => ({
  playerId: 'a',
  queueId: 420,
  championId: 1,
  championName: 'Ahri',
  games: 1,
  wins: 1,
  kills: 1,
  deaths: 1,
  assists: 1,
  creepScore: 100,
  durationSeconds: 600,
  ...overrides,
})

describe('summarizeGroupChampions', () => {
  const rows = [
    row({ playerId: 'a', championName: 'Ahri', games: 4, wins: 3 }),
    row({ playerId: 'b', championName: 'Ahri', games: 6, wins: 2 }),
    row({ playerId: 'a', championName: 'Zed', games: 2, wins: 2, queueId: 450 }),
  ]

  it('merges friends and lists who played most', () => {
    const [ahri] = summarizeGroupChampions(rows, QueueGroup.ALL)
    expect(ahri?.stats.games).toBe(10)
    expect(ahri?.stats.winRate).toBe(0.5)
    expect(ahri?.players.map((share) => share.playerId)).toEqual(['b', 'a'])
  })

  it('respects the queue filter', () => {
    const champions = summarizeGroupChampions(rows, QueueGroup.ARAM)
    expect(champions.map((champion) => champion.championName)).toEqual(['Zed'])
  })

  it('sorts by win rate', () => {
    const sorted = sortChampions(summarizeGroupChampions(rows, QueueGroup.ALL), 'winRate')
    expect(sorted.map((champion) => champion.championName)).toEqual(['Zed', 'Ahri'])
  })
})
