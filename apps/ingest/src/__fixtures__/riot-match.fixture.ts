// Shape mirrors a real match-v5 response (trimmed). Extra fields such as `challenges` and
// `perks` are kept on purpose to prove the schema strips what we do not use.

interface ParticipantFixtureOptions {
  puuid: string
  teamId: number
  isWin: boolean
  championName?: string
  pentaKills?: number
}

export function buildParticipantFixture(options: ParticipantFixtureOptions): Record<string, unknown> {
  return {
    puuid: options.puuid,
    riotIdGameName: `Name-${options.puuid}`,
    riotIdTagline: 'BR1',
    championId: 157,
    championName: options.championName ?? 'Yasuo',
    champLevel: 16,
    teamId: options.teamId,
    teamPosition: 'MIDDLE',
    win: options.isWin,
    kills: 8,
    deaths: 3,
    assists: 6,
    totalMinionsKilled: 190,
    neutralMinionsKilled: 12,
    goldEarned: 12_345,
    totalDamageDealtToChampions: 24_000,
    visionScore: 18,
    item0: 6672,
    item1: 3006,
    item2: 0,
    item3: 3031,
    item4: 0,
    item5: 0,
    item6: 3340,
    summoner1Id: 4,
    summoner2Id: 14,
    pentaKills: options.pentaKills ?? 0,
    playerAugment1: 1205,
    playerAugment2: 0,
    playerAugment3: 1012,
    playerAugment4: 1187,
    gameEndedInEarlySurrender: false,
    challenges: { kda: 4.67, killParticipation: 0.5 },
    perks: { styles: [] },
  }
}

interface MatchFixtureOptions {
  matchId?: string
  gameMode?: string
  queueId?: number
  participants?: Record<string, unknown>[]
}

export function buildMatchFixture(options: MatchFixtureOptions = {}): Record<string, unknown> {
  const participants =
    options.participants ??
    Array.from({ length: 10 }, (_, index) =>
      buildParticipantFixture({
        puuid: `puuid-${index + 1}`,
        teamId: index < 5 ? 100 : 200,
        isWin: index < 5,
      }),
    )

  return {
    metadata: {
      dataVersion: '2',
      matchId: options.matchId ?? 'BR1_3000000001',
      participants: participants.map((participant) => participant.puuid),
    },
    info: {
      endOfGameResult: 'GameComplete',
      gameCreation: 1_764_000_000_000,
      gameDuration: 1_800,
      gameStartTimestamp: 1_764_000_060_000,
      gameMode: options.gameMode ?? 'KIWI',
      gameVersion: '15.23.712.1234',
      platformId: 'BR1',
      queueId: options.queueId ?? 2400,
      participants,
      teams: [
        {
          teamId: 100,
          win: true,
          bans: [],
          objectives: { tower: { first: true, kills: 4 }, champion: { first: false, kills: 51 } },
        },
        {
          teamId: 200,
          win: false,
          bans: [],
          objectives: { tower: { first: false, kills: 2 }, champion: { first: true, kills: 48 } },
        },
      ],
    },
  }
}
