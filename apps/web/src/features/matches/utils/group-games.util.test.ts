import { describe, expect, it } from 'vitest'

import { getFormationLabel, toGroupGames } from '@/features/matches/utils/group-games.util'
import { buildGroupMatch, buildParticipation } from '@/test/factories'

describe('toGroupGames', () => {
  it('collapses friends of the same team into one game, newest first', () => {
    const older = buildGroupMatch({
      matchId: 'a',
      playerIds: ['p2', 'p1'],
      isWin: true,
      gameStartAt: '2026-11-01T10:00:00.000Z',
    })
    const newer = buildGroupMatch({
      matchId: 'b',
      playerIds: ['p3'],
      isWin: false,
      gameStartAt: '2026-11-02T10:00:00.000Z',
    })

    const games = toGroupGames([...older, ...newer])

    expect(games.map((game) => game.matchId)).toEqual(['b', 'a'])
    expect(games[1]?.members.map((member) => member.playerId)).toEqual(['p1', 'p2'])
  })

  it('keeps friends on opposite teams apart', () => {
    const games = toGroupGames([
      buildParticipation({ matchId: 'x', playerId: 'p1', teamId: 100, isWin: true }),
      buildParticipation({ matchId: 'x', playerId: 'p2', teamId: 200, isWin: false }),
    ])
    expect(games).toHaveLength(2)
  })
})

describe('getFormationLabel', () => {
  it.each([
    [1, 'Sem o grupo'],
    [2, 'Dupla'],
    [3, 'Trio'],
    [4, 'Quarteto'],
    [5, 'Quinteto'],
  ])('%i → %s', (size, label) => {
    expect(getFormationLabel(size)).toBe(label)
  })
})
