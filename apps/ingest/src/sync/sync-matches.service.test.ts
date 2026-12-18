import { pino } from 'pino'
import { describe, expect, it, vi } from 'vitest'

import { buildMatchFixture } from '@ingest/__fixtures__/riot-match.fixture'
import { matchSchema } from '@ingest/riot/riot.schemas'
import { getStartTimeSeconds, syncMatches } from '@ingest/sync/sync-matches.service'

import type { MappedMatch } from '@ingest/mappers/match.mapper'
import type { MatchesRepository, PlayersRepository } from '@ingest/supabase/repositories.types'
import type { ResolvedPlayer, RiotApi } from '@ingest/sync/sync.types'

const silentLogger = pino({ level: 'silent' })
const settings = { maxMatchesPerPlayer: 100, backfillDays: 30 }
const runStartedAt = new Date('2026-11-29T12:00:00.000Z')

function buildPlayer(id: string): ResolvedPlayer {
  return {
    id,
    puuid: `puuid-${id}`,
    game_name: id,
    tag_line: 'BR1',
    platform: 'br1',
    last_synced_at: null,
  }
}

interface FakeOptions {
  matchIdsByPuuid: Record<string, string[]>
  existingMatchIds?: string[]
  failingMatchIds?: string[]
}

function createFakes({
  matchIdsByPuuid,
  existingMatchIds = [],
  failingMatchIds = [],
}: FakeOptions): {
  riotApi: RiotApi
  matchesRepository: MatchesRepository & { ingested: MappedMatch[] }
  playersRepository: PlayersRepository
} {
  const ingested: MappedMatch[] = []
  const riotApi: RiotApi = {
    getAccountByRiotId: vi.fn(),
    getAccountByPuuid: vi.fn(),
    getSummonerByPuuid: vi.fn(),
    getMatchIds: vi.fn((_platform: string, puuid: string) =>
      Promise.resolve(matchIdsByPuuid[puuid] ?? []),
    ),
    getMatch: vi.fn((_platform: string, matchId: string) => {
      if (failingMatchIds.includes(matchId)) return Promise.reject(new Error('boom'))
      return Promise.resolve(matchSchema.parse(buildMatchFixture({ matchId })))
    }),
  }
  return {
    riotApi,
    matchesRepository: {
      ingested,
      findExistingRiotMatchIds: (ids) =>
        Promise.resolve(new Set(ids.filter((id) => existingMatchIds.includes(id)))),
      ingestMatch: (mappedMatch) => {
        ingested.push(mappedMatch)
        return Promise.resolve()
      },
      linkParticipantsToPlayers: () => Promise.resolve(0),
    },
    playersRepository: {
      listActive: vi.fn(),
      insert: vi.fn(),
      update: vi.fn(() => Promise.resolve()),
    },
  }
}

describe('syncMatches', () => {
  it('fetches shared matches once and skips matches already stored', async () => {
    const fakes = createFakes({
      matchIdsByPuuid: { 'puuid-a': ['BR1_1', 'BR1_2'], 'puuid-b': ['BR1_2', 'BR1_3'] },
      existingMatchIds: ['BR1_3'],
    })

    const result = await syncMatches(
      { ...fakes, logger: silentLogger },
      { players: [buildPlayer('a'), buildPlayer('b')], runStartedAt, settings },
    )

    expect(result).toEqual({ matchesInserted: 2, failures: [] })
    expect(fakes.matchesRepository.ingested.map((mapped) => mapped.match.riot_match_id)).toEqual([
      'BR1_1',
      'BR1_2',
    ])
    expect(fakes.riotApi.getMatch).toHaveBeenCalledTimes(2)
  })

  it('advances last_synced_at for every listed player after a clean run', async () => {
    const fakes = createFakes({ matchIdsByPuuid: { 'puuid-a': ['BR1_1'] } })

    await syncMatches(
      { ...fakes, logger: silentLogger },
      { players: [buildPlayer('a')], runStartedAt, settings },
    )

    expect(fakes.playersRepository.update).toHaveBeenCalledWith('a', {
      last_synced_at: runStartedAt.toISOString(),
    })
  })

  it('keeps the cursor and reports the failure when a match cannot be ingested', async () => {
    const fakes = createFakes({
      matchIdsByPuuid: { 'puuid-a': ['BR1_1', 'BR1_BAD'] },
      failingMatchIds: ['BR1_BAD'],
    })

    const result = await syncMatches(
      { ...fakes, logger: silentLogger },
      { players: [buildPlayer('a')], runStartedAt, settings },
    )

    expect(result.matchesInserted).toBe(1)
    expect(result.failures).toEqual([{ scope: 'match:BR1_BAD', message: 'boom' }])
    expect(fakes.playersRepository.update).not.toHaveBeenCalled()
  })

  it('pages through match ids until the configured maximum', async () => {
    const fullPage = Array.from({ length: 100 }, (_, index) => `BR1_${index}`)
    const fakes = createFakes({ matchIdsByPuuid: { 'puuid-a': fullPage } })

    await syncMatches(
      { ...fakes, logger: silentLogger },
      {
        players: [buildPlayer('a')],
        runStartedAt,
        settings: { ...settings, maxMatchesPerPlayer: 150 },
      },
    )

    expect(fakes.riotApi.getMatchIds).toHaveBeenNthCalledWith(
      2,
      'br1',
      'puuid-a',
      expect.objectContaining({ start: 100, count: 50 }),
    )
  })

  it('lists ranked solo, ranked flex and ARAM, but never the private ARAM: Mayhem', async () => {
    const fakes = createFakes({ matchIdsByPuuid: { 'puuid-a': ['BR1_1'] } })

    const result = await syncMatches(
      { ...fakes, logger: silentLogger },
      { players: [buildPlayer('a')], runStartedAt, settings },
    )

    const queues = vi.mocked(fakes.riotApi.getMatchIds).mock.calls.map(([, , query]) => query.queue)
    expect(queues).toEqual([420, 440, 450])
    // The same id returned by several queue listings is still ingested once.
    expect(result.matchesInserted).toBe(1)
  })
})

describe('getStartTimeSeconds', () => {
  it('uses the backfill window on the first sync', () => {
    vi.setSystemTime(new Date('2026-11-29T00:00:00.000Z'))
    const expected = Math.floor(Date.parse('2026-10-30T00:00:00.000Z') / 1000)
    expect(getStartTimeSeconds(null, 30)).toBe(expected)
    vi.useRealTimers()
  })

  it('re-lists one hour of overlap after the last sync', () => {
    const lastSyncedAt = '2026-11-29T10:00:00.000Z'
    expect(getStartTimeSeconds(lastSyncedAt, 30)).toBe(
      Date.parse('2026-11-29T09:00:00.000Z') / 1000,
    )
  })
})
