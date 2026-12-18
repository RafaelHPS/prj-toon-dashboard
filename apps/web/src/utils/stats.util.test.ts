import { describe, expect, it } from 'vitest'

import { buildParticipation } from '@/test/factories'
import { groupBy, summarizeParticipations, summarizeStats } from '@/utils/stats.util'

describe('summarizeParticipations', () => {
  it('derives win rate, KDA and damage per minute from summed counters', () => {
    const summary = summarizeParticipations([
      buildParticipation({
        isWin: true,
        kills: 10,
        deaths: 2,
        assists: 10,
        damageToChampions: 30_000,
        durationSeconds: 1_200,
      }),
      buildParticipation({
        isWin: false,
        kills: 0,
        deaths: 8,
        assists: 0,
        damageToChampions: 18_000,
        durationSeconds: 1_200,
      }),
    ])

    expect(summary).toMatchObject({ games: 2, wins: 1, losses: 1, winRate: 0.5 })
    // (10 + 0 + 10 + 0) / (2 + 8): a sum of counters, not an average of per-game KDAs.
    expect(summary.kda).toBe(2)
    expect(summary.damagePerMinute).toBe(1_200)
    expect(summary.averageKills).toBe(5)
  })

  it('returns zeros without games', () => {
    expect(summarizeParticipations([])).toMatchObject({
      games: 0,
      winRate: 0,
      kda: 0,
      damagePerMinute: 0,
    })
  })

  it('uses max(deaths, 1) for a deathless game', () => {
    expect(
      summarizeStats({
        games: 1,
        wins: 1,
        kills: 4,
        deaths: 0,
        assists: 6,
        damageToChampions: 0,
        durationSeconds: 60,
      }).kda,
    ).toBe(10)
  })
})

describe('groupBy', () => {
  it('groups keeping insertion order', () => {
    const groups = groupBy(['ab', 'b', 'ac'], (value) => value[0])
    expect([...groups]).toEqual([
      ['a', ['ab', 'ac']],
      ['b', ['b']],
    ])
  })
})
