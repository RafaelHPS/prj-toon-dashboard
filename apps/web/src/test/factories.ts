import type { Match, MatchParticipant } from '@/features/matches/types'

/** Test data builders — keep tests focused on the fields that matter to them. */
export function buildParticipant(overrides: Partial<MatchParticipant> = {}): MatchParticipant {
  return {
    playerId: null,
    puuid: 'puuid',
    participantIndex: 1,
    riotIdGameName: 'Someone',
    riotIdTagLine: 'BR1',
    championId: 103,
    championName: 'Ahri',
    championLevel: 16,
    teamId: 100,
    teamPosition: 'MIDDLE',
    isWin: true,
    kills: 5,
    deaths: 3,
    assists: 7,
    creepScore: 180,
    goldEarned: 11_000,
    damageToChampions: 20_000,
    visionScore: 20,
    itemIds: [3089, 3020],
    summonerSpellIds: [4, 14],
    ...overrides,
  }
}

export function buildMatch(overrides: Partial<Match> = {}): Match {
  return {
    id: 'match-uuid',
    riotMatchId: 'BR1_1',
    queueId: 420,
    gameMode: 'CLASSIC',
    gameStartAt: '2026-11-29T10:00:00.000Z',
    durationSeconds: 1_800,
    isRemake: false,
    participants: [],
    ...overrides,
  }
}
