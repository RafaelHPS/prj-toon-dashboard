import { describe, expect, it } from 'vitest'

import { buildMatchFixture, buildParticipantFixture } from '@ingest/__fixtures__/riot-match.fixture'
import { mapMatch } from '@ingest/mappers/match.mapper'
import { matchSchema } from '@ingest/riot/riot.schemas'

const parseFixture = (fixture: Record<string, unknown>): ReturnType<typeof matchSchema.parse> =>
  matchSchema.parse(fixture)

describe('mapMatch', () => {
  it('maps match metadata to the matches row', () => {
    const { match } = mapMatch(parseFixture(buildMatchFixture()), new Map())

    expect(match).toEqual({
      riot_match_id: 'BR1_3000000001',
      platform_id: 'BR1',
      queue_id: 420,
      game_mode: 'CLASSIC',
      game_version: '15.23.712.1234',
      game_start_at: new Date(1_764_000_060_000).toISOString(),
      game_duration_seconds: 1_800,
      is_remake: false,
    })
  })

  it('fills player_id only for tracked friends', () => {
    const playerIdByPuuid = new Map([['puuid-2', 'player-uuid-2']])
    const { participants } = mapMatch(parseFixture(buildMatchFixture()), playerIdByPuuid)

    expect(participants).toHaveLength(10)
    expect(participants.filter((participant) => participant.player_id !== null)).toEqual([
      expect.objectContaining({
        puuid: 'puuid-2',
        player_id: 'player-uuid-2',
        participant_index: 2,
      }),
    ])
  })

  it('drops empty item slots and keeps the trinket', () => {
    const { participants } = mapMatch(parseFixture(buildMatchFixture()), new Map())
    expect(participants[0]?.item_ids).toEqual([6672, 3006, 3031, 3340])
    expect(participants[0]?.summoner_spell_ids).toEqual([4, 14])
  })

  it('flags remakes', () => {
    const remakeParticipant = {
      ...buildParticipantFixture({ puuid: 'p1', teamId: 100, isWin: false }),
      gameEndedInEarlySurrender: true,
    }
    const fixture = buildMatchFixture({ participants: [remakeParticipant] })
    expect(mapMatch(parseFixture(fixture), new Map()).match.is_remake).toBe(true)
  })

  it('uses the Arena sub-team as team id', () => {
    const arenaParticipant = {
      ...buildParticipantFixture({ puuid: 'p1', teamId: 0, isWin: true }),
      playerSubteamId: 4,
    }
    const fixture = buildMatchFixture({ gameMode: 'CHERRY', participants: [arenaParticipant] })
    expect(mapMatch(parseFixture(fixture), new Map()).participants[0]?.team_id).toBe(4)
  })
})
