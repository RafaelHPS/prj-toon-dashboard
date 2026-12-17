import { describe, expect, it } from 'vitest'

import { hasRankChanged, mapLeagueEntries } from '@ingest/mappers/ranked.mapper'

const soloEntry = {
  queueType: 'RANKED_SOLO_5x5',
  tier: 'GOLD',
  rank: 'II',
  leaguePoints: 45,
  wins: 30,
  losses: 25,
}

describe('mapLeagueEntries', () => {
  it('keeps only tracked ranked queues', () => {
    const rows = mapLeagueEntries('player-1', [soloEntry, { ...soloEntry, queueType: 'CHERRY' }])
    expect(rows).toEqual([
      {
        player_id: 'player-1',
        queue_type: 'RANKED_SOLO_5x5',
        tier: 'GOLD',
        rank: 'II',
        league_points: 45,
        wins: 30,
        losses: 25,
      },
    ])
  })
})

describe('hasRankChanged', () => {
  const [snapshot] = mapLeagueEntries('player-1', [soloEntry])

  it('is true when there is no previous snapshot', () => {
    expect(hasRankChanged(snapshot!, undefined)).toBe(true)
  })

  it('is false for an identical snapshot', () => {
    expect(hasRankChanged(snapshot!, { ...snapshot! })).toBe(false)
  })

  it('is true when LP changed', () => {
    expect(hasRankChanged({ ...snapshot!, league_points: 60 }, snapshot)).toBe(true)
  })
})
