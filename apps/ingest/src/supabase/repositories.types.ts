import type { MappedMatch } from '@ingest/mappers/match.mapper'
import type { RankedSnapshotRow } from '@ingest/mappers/ranked.mapper'
import type { TableRow, TableUpdate } from '@toon/shared'

export type PlayerRecord = Pick<
  TableRow<'players'>,
  'id' | 'puuid' | 'game_name' | 'tag_line' | 'platform' | 'last_synced_at'
>

export interface NewPlayer {
  gameName: string
  tagLine: string
  platform: string
  puuid: string
}

export interface PlayersRepository {
  listActive: () => Promise<PlayerRecord[]>
  update: (playerId: string, changes: TableUpdate<'players'>) => Promise<void>
  insert: (player: NewPlayer) => Promise<string>
}

export interface MatchesRepository {
  findExistingRiotMatchIds: (riotMatchIds: readonly string[]) => Promise<Set<string>>
  ingestMatch: (mappedMatch: MappedMatch) => Promise<void>
  linkParticipantsToPlayers: () => Promise<number>
}

export type LatestRankedSnapshot = Pick<
  TableRow<'ranked_snapshots'>,
  'queue_type' | 'tier' | 'rank' | 'league_points' | 'wins' | 'losses'
>

export interface RankedRepository {
  findLatestByPlayer: (playerId: string) => Promise<LatestRankedSnapshot[]>
  insertMany: (snapshots: RankedSnapshotRow[]) => Promise<void>
}

export interface SyncRunResult {
  status: 'SUCCESS' | 'FAILED'
  matchesInserted: number
  errorMessage: string | null
}

export interface SyncRunsRepository {
  start: () => Promise<string>
  finish: (syncRunId: string, result: SyncRunResult) => Promise<void>
}
