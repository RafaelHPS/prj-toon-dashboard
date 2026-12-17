import type { Logger } from '@ingest/config/logger.config'
import type { RiotApiClient } from '@ingest/riot/riot-api.client'
import type {
  MatchesRepository,
  PlayerRecord,
  PlayersRepository,
  RankedRepository,
  SyncRunsRepository,
} from '@ingest/supabase/repositories.types'

/** The Riot client surface used by the sync services (lets tests pass a fake). */
export type RiotApi = Pick<
  RiotApiClient,
  | 'getAccountByRiotId'
  | 'getAccountByPuuid'
  | 'getSummonerByPuuid'
  | 'getLeagueEntriesByPuuid'
  | 'getMatchIds'
  | 'getMatch'
>

export interface SyncDependencies {
  riotApi: RiotApi
  playersRepository: PlayersRepository
  matchesRepository: MatchesRepository
  rankedRepository: RankedRepository
  syncRunsRepository: SyncRunsRepository
  logger: Logger
}

export interface SyncSettings {
  maxMatchesPerPlayer: number
  backfillDays: number
}

/** A tracked player whose PUUID is known (resolved through account-v1 when missing). */
export type ResolvedPlayer = PlayerRecord & { puuid: string }

/** Failure of one unit of work; the run continues and reports it at the end. */
export interface SyncFailure {
  scope: string
  message: string
}

/** Extracts a safe message from an unknown thrown value. */
export function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
