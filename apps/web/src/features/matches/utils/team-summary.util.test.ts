import { describe, expect, it } from 'vitest'

import {
  getAugmentsPerPlayer,
  getGroupResult,
  getPatch,
  summarizeTeams,
} from '@/features/matches/utils/team-summary.util'
import { buildMatch, buildParticipant } from '@/test/factories'

const blueFriend = buildParticipant({
  puuid: 'a',
  playerId: 'p1',
  teamId: 100,
  isWin: false,
  kills: 10,
  augmentIds: [1, 2, 3, 4],
})
const blueStranger = buildParticipant({ puuid: 'b', teamId: 100, isWin: false, kills: 5 })
const redStranger = buildParticipant({ puuid: 'c', teamId: 200, isWin: true, kills: 20 })

describe('summarizeTeams', () => {
  it('sums kills per team and reads towers from match_teams', () => {
    const match = buildMatch({
      participants: [blueFriend, blueStranger, redStranger],
      teams: [
        { teamId: 100, isWin: false, towerKills: 2 },
        { teamId: 200, isWin: true, towerKills: 4 },
      ],
    })
    const [blue, red] = summarizeTeams(match)
    expect(blue).toMatchObject({ name: 'Time Azul', kills: 15, towerKills: 2, friendCount: 1 })
    expect(red).toMatchObject({ name: 'Time Vermelho', kills: 20, towerKills: 4, isWin: true })
  })
})

describe('getGroupResult', () => {
  it('detects wins, losses and split groups', () => {
    expect(getGroupResult(buildMatch({ participants: [blueFriend, redStranger] }))).toBe('LOSS')
    const redFriend = { ...redStranger, playerId: 'p2' }
    expect(getGroupResult(buildMatch({ participants: [blueFriend, redFriend] }))).toBe('SPLIT')
    expect(getGroupResult(buildMatch({ participants: [redFriend] }))).toBe('WIN')
  })
})

describe('match details', () => {
  it('extracts the patch and augments per player', () => {
    expect(getPatch('16.23.712.1234')).toBe('16.23')
    expect(getAugmentsPerPlayer(buildMatch({ participants: [blueFriend, blueStranger] }))).toBe(4)
  })
})
