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
      queue_id: 2400,
      game_mode: 'KIWI',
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

  it('keeps augments in pick order without empty slots, and pentakills', () => {
    const participant = buildParticipantFixture({
      puuid: 'p1',
      teamId: 100,
      isWin: true,
      pentaKills: 2,
    })
    const fixture = buildMatchFixture({ participants: [participant] })
    const [mapped] = mapMatch(parseFixture(fixture), new Map()).participants

    expect(mapped?.augment_ids).toEqual([1205, 1012, 1187])
    expect(mapped?.pentakills).toBe(2)
  })

  it('accepts participants without augment fields', () => {
    const { playerAugment1, playerAugment2, playerAugment3, playerAugment4, ...withoutAugments } =
      buildParticipantFixture({ puuid: 'p1', teamId: 100, isWin: true })
    expect([playerAugment1, playerAugment2, playerAugment3, playerAugment4]).toHaveLength(4)
    const fixture = buildMatchFixture({ participants: [withoutAugments] })

    expect(mapMatch(parseFixture(fixture), new Map()).participants[0]?.augment_ids).toEqual([])
  })

  it('maps team results and towers destroyed', () => {
    const { teams } = mapMatch(parseFixture(buildMatchFixture()), new Map())
    expect(teams).toEqual([
      { team_id: 100, is_win: true, tower_kills: 4 },
      { team_id: 200, is_win: false, tower_kills: 2 },
    ])
  })
})
