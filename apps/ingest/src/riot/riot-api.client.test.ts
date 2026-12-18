import { describe, expect, it, vi } from 'vitest'

import { buildMatchFixture } from '@ingest/__fixtures__/riot-match.fixture'
import { RateLimiter } from '@ingest/riot/rate-limiter'
import { RiotApiClient } from '@ingest/riot/riot-api.client'
import { RiotApiError, RiotNotFoundError, RiotSchemaError } from '@ingest/riot/riot-api.errors'

import type { RateLimiterClock } from '@ingest/riot/rate-limiter'

const instantClock: RateLimiterClock = { now: () => 0, sleep: () => Promise.resolve() }

function createClient(responses: Response[]): {
  client: RiotApiClient
  fetchFn: ReturnType<typeof vi.fn<typeof fetch>>
  sleep: ReturnType<typeof vi.fn<RateLimiterClock['sleep']>>
} {
  const fetchFn = vi.fn<typeof fetch>()
  responses.forEach((response) => fetchFn.mockResolvedValueOnce(response))
  const sleep = vi.fn<RateLimiterClock['sleep']>(() => Promise.resolve())
  const client = new RiotApiClient({
    apiKey: 'RGAPI-test',
    rateLimiter: new RateLimiter([{ limit: 1_000, intervalMs: 1_000 }], instantClock),
    fetchFn,
    clock: { now: () => 0, sleep },
  })
  return { client, fetchFn, sleep }
}

const jsonResponse = (body: unknown, init?: ResponseInit): Response =>
  new Response(JSON.stringify(body), { status: 200, ...init })

describe('RiotApiClient', () => {
  it('routes match-v5 to the regional host and sends the API key header', async () => {
    const { client, fetchFn } = createClient([jsonResponse(['BR1_1', 'BR1_2'])])

    const matchIds = await client.getMatchIds('br1', 'puuid-1', {
      queue: 2400,
      start: 0,
      count: 2,
      startTime: 10,
    })

    expect(matchIds).toEqual(['BR1_1', 'BR1_2'])
    const [url, init] = fetchFn.mock.calls[0]!
    expect(url).toBe(
      'https://americas.api.riotgames.com/lol/match/v5/matches/by-puuid/puuid-1/ids?start=0&count=2&queue=2400&startTime=10',
    )
    expect(init?.headers).toEqual({ 'X-Riot-Token': 'RGAPI-test' })
  })

  it('routes summoner-v4 to the platform host', async () => {
    const { client, fetchFn } = createClient([
      jsonResponse({ profileIconId: 1, summonerLevel: 30 }),
    ])
    await client.getSummonerByPuuid('BR1', 'puuid-1')
    expect(fetchFn.mock.calls[0]![0]).toMatch(/^https:\/\/br1\.api\.riotgames\.com\/lol\/summoner/)
  })

  it('retries 429 honoring Retry-After', async () => {
    const { client, sleep } = createClient([
      new Response(null, { status: 429, headers: { 'Retry-After': '3' } }),
      jsonResponse(buildMatchFixture()),
    ])

    const match = await client.getMatch('br1', 'BR1_3000000001')

    expect(match.metadata.matchId).toBe('BR1_3000000001')
    expect(sleep).toHaveBeenCalledWith(3_000)
  })

  it('gives up after repeated server errors', async () => {
    const { client } = createClient(
      Array.from({ length: 4 }, () => new Response(null, { status: 503 })),
    )
    await expect(client.getMatch('br1', 'BR1_1')).rejects.toBeInstanceOf(RiotApiError)
  })

  it('maps 404 to RiotNotFoundError without retrying', async () => {
    const { client, fetchFn } = createClient([new Response(null, { status: 404 })])
    await expect(
      client.getAccountByRiotId('br1', { gameName: 'Nobody', tagLine: 'BR1' }),
    ).rejects.toBeInstanceOf(RiotNotFoundError)
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })

  it('does not retry 403 (invalid or expired key)', async () => {
    const { client, fetchFn } = createClient([new Response(null, { status: 403 })])
    await expect(client.getMatch('br1', 'BR1_1')).rejects.toMatchObject({ status: 403 })
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })

  it('rejects responses that do not match the schema', async () => {
    const { client } = createClient([jsonResponse({ metadata: {} })])
    await expect(client.getMatch('br1', 'BR1_1')).rejects.toBeInstanceOf(RiotSchemaError)
  })
})
