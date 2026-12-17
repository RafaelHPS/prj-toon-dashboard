import { describe, expect, it } from 'vitest'

import {
  getGroupResult,
  getMaxKillsRecord,
  getRecentForm,
  getTogetherStats,
} from '@/features/matches/utils/match-insights.util'
import { buildMatch, buildParticipant } from '@/test/factories'

const duoWin = buildMatch({
  riotMatchId: 'BR1_DUO',
  participants: [
    buildParticipant({ playerId: 'a', teamId: 100, isWin: true, kills: 12 }),
    buildParticipant({ playerId: 'b', teamId: 100, isWin: true, kills: 3 }),
  ],
})
const soloLoss = buildMatch({
  riotMatchId: 'BR1_SOLO',
  participants: [buildParticipant({ playerId: 'a', teamId: 200, isWin: false, kills: 20 })],
})
const opponents = buildMatch({
  riotMatchId: 'BR1_VS',
  participants: [
    buildParticipant({ playerId: 'a', teamId: 100, isWin: true }),
    buildParticipant({ playerId: 'b', teamId: 200, isWin: false }),
  ],
})
const remake = buildMatch({
  isRemake: true,
  participants: [buildParticipant({ playerId: 'a', isWin: false })],
})

describe('getGroupResult', () => {
  it('follows the team with most friends', () => {
    const match = buildMatch({
      participants: [
        buildParticipant({ playerId: 'a', isWin: false }),
        buildParticipant({ playerId: 'b', isWin: false }),
        buildParticipant({ playerId: 'c', isWin: true, teamId: 200 }),
      ],
    })
    expect(getGroupResult(match)).toBe(false)
  })
})

describe('getRecentForm', () => {
  it('returns the latest results of a friend, skipping remakes', () => {
    expect(getRecentForm([remake, duoWin, soloLoss, opponents], 'a')).toEqual([true, false, true])
  })
})

describe('getTogetherStats', () => {
  it('counts only matches with friends on the same team', () => {
    expect(getTogetherStats([duoWin, soloLoss, opponents, remake])).toEqual({ games: 1, wins: 1 })
  })
})

describe('getMaxKillsRecord', () => {
  it('finds the most kills by a friend', () => {
    expect(getMaxKillsRecord([duoWin, soloLoss])).toEqual({
      playerId: 'a',
      kills: 20,
      championName: 'Ahri',
      riotMatchId: 'BR1_SOLO',
    })
  })
})
