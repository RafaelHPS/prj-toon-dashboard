import { RiotApiError, RiotNotFoundError, RiotSchemaError } from '@ingest/riot/riot-api.errors'
import { systemClock } from '@ingest/riot/rate-limiter'
import { getRegionalRoute } from '@ingest/riot/riot-routing.util'
import {
  accountSchema,
  leagueEntriesSchema,
  matchIdsSchema,
  matchSchema,
  summonerSchema,
} from '@ingest/riot/riot.schemas'

import type { RateLimiter, RateLimiterClock } from '@ingest/riot/rate-limiter'
import type {
  RiotAccount,
  RiotLeagueEntry,
  RiotMatch,
  RiotSummoner,
} from '@ingest/riot/riot.schemas'
import type { RiotId } from '@toon/shared'
import type { ZodType } from 'zod'

const MAX_ATTEMPTS = 4
const BASE_RETRY_DELAY_MS = 1_000
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504])

export interface RiotApiClientOptions {
  apiKey: string
  rateLimiter: RateLimiter
  fetchFn?: typeof fetch
  clock?: RateLimiterClock
}

export interface MatchIdsQuery {
  startTime?: number
  start: number
  count: number
}

/**
 * Typed client for the subset of the Riot API the dashboard needs.
 * Every response is validated with Zod; 429/5xx are retried honoring `Retry-After`.
 */
export class RiotApiClient {
  private readonly apiKey: string
  private readonly rateLimiter: RateLimiter
  private readonly fetchFn: typeof fetch
  private readonly clock: RateLimiterClock

  constructor(options: RiotApiClientOptions) {
    this.apiKey = options.apiKey
    this.rateLimiter = options.rateLimiter
    this.fetchFn = options.fetchFn ?? fetch
    this.clock = options.clock ?? systemClock
  }

  getAccountByRiotId(platform: string, { gameName, tagLine }: RiotId): Promise<RiotAccount> {
    const path = `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`
    return this.request(this.regionalUrl(platform, path), accountSchema)
  }

  getAccountByPuuid(platform: string, puuid: string): Promise<RiotAccount> {
    const path = `/riot/account/v1/accounts/by-puuid/${encodeURIComponent(puuid)}`
    return this.request(this.regionalUrl(platform, path), accountSchema)
  }

  getSummonerByPuuid(platform: string, puuid: string): Promise<RiotSummoner> {
    const path = `/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(puuid)}`
    return this.request(this.platformUrl(platform, path), summonerSchema)
  }

  getLeagueEntriesByPuuid(platform: string, puuid: string): Promise<RiotLeagueEntry[]> {
    const path = `/lol/league/v4/entries/by-puuid/${encodeURIComponent(puuid)}`
    return this.request(this.platformUrl(platform, path), leagueEntriesSchema)
  }

  getMatchIds(platform: string, puuid: string, query: MatchIdsQuery): Promise<string[]> {
    const params = new URLSearchParams({ start: String(query.start), count: String(query.count) })
    if (query.startTime !== undefined) params.set('startTime', String(query.startTime))
    const path = `/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids?${params.toString()}`
    return this.request(this.regionalUrl(platform, path), matchIdsSchema)
  }

  getMatch(platform: string, matchId: string): Promise<RiotMatch> {
    const path = `/lol/match/v5/matches/${encodeURIComponent(matchId)}`
    return this.request(this.regionalUrl(platform, path), matchSchema)
  }

  private regionalUrl(platform: string, path: string): string {
    return `https://${getRegionalRoute(platform)}.api.riotgames.com${path}`
  }

  private platformUrl(platform: string, path: string): string {
    return `https://${platform.toLowerCase()}.api.riotgames.com${path}`
  }

  private async request<T>(url: string, schema: ZodType<T>): Promise<T> {
    const path = new URL(url).pathname
    for (let attempt = 1; ; attempt += 1) {
      await this.rateLimiter.acquire()
      const response = await this.fetchFn(url, { headers: { 'X-Riot-Token': this.apiKey } })
      if (response.ok) return this.parseBody(response, schema, path)
      if (response.status === 404) throw new RiotNotFoundError(path)

      const isRetryable = RETRYABLE_STATUSES.has(response.status) && attempt < MAX_ATTEMPTS
      if (!isRetryable) {
        throw new RiotApiError(`Riot API ${response.status} for ${path}`, response.status, path)
      }
      await this.clock.sleep(getRetryDelayMs(response, attempt))
    }
  }

  private async parseBody<T>(response: Response, schema: ZodType<T>, path: string): Promise<T> {
    const body: unknown = await response.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) throw new RiotSchemaError(path, parsed.error.message)
    return parsed.data
  }
}

/** `Retry-After` (seconds) when Riot sends it, otherwise exponential backoff. */
function getRetryDelayMs(response: Response, attempt: number): number {
  const retryAfterSeconds = Number(response.headers.get('Retry-After'))
  if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) return retryAfterSeconds * 1_000
  return BASE_RETRY_DELAY_MS * 2 ** (attempt - 1)
}
