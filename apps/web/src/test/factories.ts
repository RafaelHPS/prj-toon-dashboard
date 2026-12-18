import type { Player } from '@/features/players/types'
import type { FriendParticipation, Match, MatchParticipant } from '@/features/matches/types'

/** Test data builders — keep tests focused on the fields that matter to them. */
export function buildPlayer(overrides: Partial<Player> = {}): Player {
  return {
    id: 'p1',
    gameName: 'Kaizen',
    tagLine: 'BR1',
    profileIconId: null,
    summonerLevel: 100,
    ...overrides,
  }
}

export function buildParticipation(
  overrides: Partial<FriendParticipation> = {},
): FriendParticipation {
  return {
    matchId: 'm1',
    riotMatchId: 'BR1_1',
    queueId: 450,
    gameStartAt: '2026-11-29T10:00:00.000Z',
    durationSeconds: 1_200,
    playerId: 'p1',
    championId: 103,
    championName: 'Ahri',
    teamId: 100,
    isWin: true,
    kills: 10,
    deaths: 5,
    assists: 20,
    creepScore: 50,
    goldEarned: 12_000,
    damageToChampions: 40_000,
    pentakills: 0,
    itemIds: [],
    augmentIds: [],
    teammatePlayerIds: [],
    ...overrides,
  }
}

interface GroupMatchSeed {
  matchId: string
  playerIds: readonly string[]
  isWin: boolean
  gameStartAt?: string
}

/** All participations of one match where the given friends played on the same team. */
export function buildGroupMatch({
  matchId,
  playerIds,
  isWin,
  gameStartAt = '2026-11-29T10:00:00.000Z',
}: GroupMatchSeed): FriendParticipation[] {
  return playerIds.map((playerId) =>
    buildParticipation({
      matchId,
      riotMatchId: `BR1_${matchId}`,
      playerId,
      isWin,
      gameStartAt,
      teammatePlayerIds: playerIds.filter((id) => id !== playerId).toSorted(),
    }),
  )
}

export function buildParticipant(overrides: Partial<MatchParticipant> = {}): MatchParticipant {
  return {
    playerId: null,
    puuid: 'puuid',
    participantIndex: 1,
    riotIdGameName: 'Someone',
    riotIdTagLine: 'BR1',
    championId: 103,
    championName: 'Ahri',
    championLevel: 18,
    teamId: 100,
    isWin: true,
    kills: 5,
    deaths: 3,
    assists: 7,
    creepScore: 50,
    goldEarned: 11_000,
    damageToChampions: 20_000,
    pentakills: 0,
    itemIds: [3089, 3020],
    augmentIds: [],
    ...overrides,
  }
}

export function buildMatch(overrides: Partial<Match> = {}): Match {
  return {
    id: 'match-uuid',
    riotMatchId: 'BR1_1',
    queueId: 450,
    gameVersion: '16.23.712.1234',
    gameStartAt: '2026-11-29T10:00:00.000Z',
    durationSeconds: 1_200,
    isRemake: false,
    participants: [],
    teams: [],
    ...overrides,
  }
}
