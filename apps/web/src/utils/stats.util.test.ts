import { describe, expect, it } from 'vitest'

import { summarizeBy, summarizeStats, sumStatTotals } from '@/utils/stats.util'

const soloQueue = {
  queueId: 420,
  games: 10,
  wins: 6,
  kills: 50,
  deaths: 30,
  assists: 70,
  creepScore: 1_800,
  durationSeconds: 18_000,
}
const aram = {
  queueId: 450,
  games: 10,
  wins: 4,
  kills: 100,
  deaths: 90,
  assists: 200,
  creepScore: 400,
  durationSeconds: 12_000,
}

describe('summarizeStats', () => {
  it('derives win rate, KDA and CS per minute from totals', () => {
    const summary = summarizeStats(soloQueue)
    expect(summary.losses).toBe(4)
    expect(summary.winRate).toBe(0.6)
    expect(summary.kda).toBe(4)
    expect(summary.creepScorePerMinute).toBe(6)
  })

  it('uses deaths = 1 for deathless records instead of Infinity', () => {
    expect(summarizeStats({ ...soloQueue, deaths: 0 }).kda).toBe(120)
  })

  it('returns zeros for players without games', () => {
    expect(summarizeStats(sumStatTotals([]))).toMatchObject({
      winRate: 0,
      kda: 0,
      creepScorePerMinute: 0,
    })
  })
})

describe('aggregation across queues', () => {
  it('sums counters before computing ratios (not an average of ratios)', () => {
    const summary = summarizeStats(sumStatTotals([soloQueue, aram]))
    expect(summary.games).toBe(20)
    expect(summary.winRate).toBe(0.5)
    expect(summary.kda).toBeCloseTo((150 + 270) / 120)
  })

  it('groups rows by key', () => {
    const byQueue = summarizeBy([soloQueue, aram], (row) => row.queueId)
    expect(byQueue.get(420)?.winRate).toBe(0.6)
    expect(byQueue.get(450)?.winRate).toBe(0.4)
  })
})
