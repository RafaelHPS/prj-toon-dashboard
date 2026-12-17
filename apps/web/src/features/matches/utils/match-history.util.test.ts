import { describe, expect, it } from 'vitest'

import { HistoryFilter, filterHistory } from '@/features/matches/utils/match-history.util'
import { buildParticipation } from '@/test/factories'

describe('filterHistory', () => {
  const solo = buildParticipation({ matchId: 'solo', isWin: false })
  const withFriends = buildParticipation({ matchId: 'group', teammatePlayerIds: ['p2'] })

  it.each([
    [HistoryFilter.ALL, ['solo', 'group']],
    [HistoryFilter.WINS, ['group']],
    [HistoryFilter.LOSSES, ['solo']],
    [HistoryFilter.WITH_GROUP, ['group']],
    [HistoryFilter.WITHOUT_GROUP, ['solo']],
  ])('%s', (filter, expected) => {
    expect(filterHistory([solo, withFriends], filter).map((row) => row.matchId)).toEqual(expected)
  })
})
