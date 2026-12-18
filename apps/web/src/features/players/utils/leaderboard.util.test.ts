import { describe, expect, it } from 'vitest'

import {
  LeaderboardSort,
  buildLeaderboard,
  getMostPlayedChampion,
} from '@/features/players/utils/leaderboard.util'
import { buildParticipation, buildPlayer } from '@/test/factories'

import type { FriendParticipation } from '@/features/matches/types'

const alice = buildPlayer({ id: 'a', gameName: 'Alice' })
const bob = buildPlayer({ id: 'b', gameName: 'Bob' })
const carol = buildPlayer({ id: 'c', gameName: 'Carol' })

function rows(
  playerId: string,
  results: boolean[],
  overrides: Partial<FriendParticipation> = {},
): FriendParticipation[] {
  return results.map((isWin, index) =>
    buildParticipation({
      playerId,
      matchId: `${playerId}${index}`,
      isWin,
      gameStartAt: `2026-11-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`,
      ...overrides,
    }),
  )
}

describe('buildLeaderboard', () => {
  const participations = [
    ...rows('a', [true, false, true, false]),
    ...rows('b', [true, true, true, false], { kills: 1, assists: 1, deaths: 10 }),
    ...rows('c', [true]),
  ]

  it('ranks qualified friends by win rate and lists the others last', () => {
    const entries = buildLeaderboard({
      players: [alice, bob, carol],
      participations,
      sortBy: LeaderboardSort.WINS,
      minGames: 2,
    })
    expect(entries.map((entry) => [entry.player.id, entry.isRanked])).toEqual([
      ['b', true],
      ['a', true],
      ['c', false],
    ])
  })

  it('sorts by KDA when asked', () => {
    const entries = buildLeaderboard({
      players: [alice, bob],
      participations,
      sortBy: LeaderboardSort.KDA,
      minGames: 1,
    })
    expect(entries[0]?.player.id).toBe('a')
  })

  it('keeps the last five results, most recent first', () => {
    const [entry] = buildLeaderboard({
      players: [alice],
      participations: rows('a', [true, true, false, false, true, false]),
      sortBy: LeaderboardSort.WINS,
      minGames: 1,
    })
    expect(entry?.recentForm).toEqual([false, true, false, false, true])
  })
})

describe('getMostPlayedChampion', () => {
  it('returns the champion with most games', () => {
    expect(
      getMostPlayedChampion([
        buildParticipation({ championName: 'Lux' }),
        buildParticipation({ championName: 'Ahri' }),
        buildParticipation({ championName: 'Ahri' }),
      ]),
    ).toEqual({ championName: 'Ahri', games: 2 })
  })
})
