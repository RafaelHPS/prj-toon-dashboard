import { describe, expect, it } from 'vitest'

import { toGroupGames } from '@/features/matches/utils/group-games.util'
import { getLongestWinStreak, summarizeGroup } from '@/features/players/utils/group-summary.util'
import { buildGroupMatch } from '@/test/factories'

const day = (dayOfMonth: number): string =>
  `2026-11-${String(dayOfMonth).padStart(2, '0')}T20:00:00.000Z`

describe('summarizeGroup', () => {
  it('counts each match once and group play only with 3+ friends', () => {
    const groupGames = toGroupGames([
      ...buildGroupMatch({ matchId: '1', playerIds: ['a', 'b', 'c'], isWin: true }),
      ...buildGroupMatch({ matchId: '2', playerIds: ['a', 'b'], isWin: false }),
      ...buildGroupMatch({ matchId: '3', playerIds: ['c'], isWin: true }),
    ])

    expect(summarizeGroup(groupGames)).toMatchObject({
      games: 3,
      wins: 2,
      losses: 1,
      groupPlayGames: 1,
      groupPlayWinRate: 1,
    })
  })
})

describe('getLongestWinStreak', () => {
  it('finds the longest run in chronological order', () => {
    const results = [true, true, false, true, true, true, false]
    const groupGames = toGroupGames(
      results.flatMap((isWin, index) =>
        buildGroupMatch({
          matchId: String(index),
          playerIds: ['a'],
          isWin,
          gameStartAt: day(index + 1),
        }),
      ),
    )
    expect(getLongestWinStreak(groupGames)).toEqual({ wins: 3, startAt: day(4), endAt: day(6) })
  })
})
