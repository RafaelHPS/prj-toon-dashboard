import { describe, expect, it } from 'vitest'

import { formatRank, formatRankScore, getRankScore } from '@/utils/rank.util'

describe('formatRank', () => {
  it('translates tier and keeps division', () => {
    expect(formatRank({ tier: 'GOLD', rank: 'II' })).toBe('Ouro II')
  })

  it('omits division for apex tiers', () => {
    expect(formatRank({ tier: 'MASTER', rank: 'I' })).toBe('Mestre')
  })
})

describe('formatRankScore', () => {
  it('reverses getRankScore for divisions', () => {
    const score = getRankScore({ tier: 'EMERALD', rank: 'III', leaguePoints: 62 })
    expect(formatRankScore(score)).toBe('Esmeralda III · 62 PDL')
  })

  it('reverses getRankScore for apex tiers', () => {
    const score = getRankScore({ tier: 'MASTER', rank: 'I', leaguePoints: 230 })
    expect(formatRankScore(score)).toBe('Mestre · 230 PDL')
  })
})

describe('getRankScore', () => {
  it('orders divisions within a tier', () => {
    const gold4 = getRankScore({ tier: 'GOLD', rank: 'IV', leaguePoints: 99 })
    const gold3 = getRankScore({ tier: 'GOLD', rank: 'III', leaguePoints: 0 })
    expect(gold3).toBeGreaterThan(gold4)
  })

  it('orders tiers above any LP of the tier below', () => {
    const silver1 = getRankScore({ tier: 'SILVER', rank: 'I', leaguePoints: 99 })
    const gold4 = getRankScore({ tier: 'GOLD', rank: 'IV', leaguePoints: 0 })
    expect(gold4).toBeGreaterThan(silver1)
  })

  it('stacks apex LP above Diamond I', () => {
    const diamond1 = getRankScore({ tier: 'DIAMOND', rank: 'I', leaguePoints: 99 })
    const master = getRankScore({ tier: 'MASTER', rank: 'I', leaguePoints: 0 })
    const grandmaster = getRankScore({ tier: 'GRANDMASTER', rank: 'I', leaguePoints: 450 })
    expect(master).toBeGreaterThan(diamond1)
    expect(grandmaster).toBeGreaterThan(master)
  })

  it('returns -1 for unknown tiers', () => {
    expect(getRankScore({ tier: 'UNRANKED', rank: '', leaguePoints: 0 })).toBe(-1)
  })
})
