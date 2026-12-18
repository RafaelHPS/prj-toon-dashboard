import { TRACKED_QUEUE_IDS } from '@toon/shared'

import { mapMatch } from '@ingest/mappers/match.mapper'
import { toErrorMessage } from '@ingest/sync/sync.types'

import type {
  ResolvedPlayer,
  SyncDependencies,
  SyncFailure,
  SyncSettings,
} from '@ingest/sync/sync.types'

type SyncMatchesDeps = Pick<
  SyncDependencies,
  'riotApi' | 'matchesRepository' | 'playersRepository' | 'logger'
>

export interface SyncMatchesParams {
  players: ResolvedPlayer[]
  runStartedAt: Date
  settings: SyncSettings
}

export interface SyncMatchesResult {
  matchesInserted: number
  failures: SyncFailure[]
}

const MATCH_IDS_PAGE_SIZE = 100
// Re-list a small overlap so matches that finished while the previous run was going are not lost.
const SYNC_OVERLAP_SECONDS = 60 * 60
const SECONDS_PER_DAY = 24 * 60 * 60

/**
 * Fetches every new ARAM: Mayhem match of the tracked players (the only mode the dashboard
 * covers; filtering by queue on match-v5 also saves most of the Riot API budget). Matches shared by several friends are fetched
 * once. `last_synced_at` only advances when the whole run succeeded, so failures are retried.
 */
export async function syncMatches(
  deps: SyncMatchesDeps,
  { players, runStartedAt, settings }: SyncMatchesParams,
): Promise<SyncMatchesResult> {
  const failures: SyncFailure[] = []
  const { platformByMatchId, listedPlayerIds } = await collectMatchIds(deps, {
    players,
    settings,
    failures,
  })

  const allMatchIds = [...platformByMatchId.keys()]
  const existing = await deps.matchesRepository.findExistingRiotMatchIds(allMatchIds)
  const newMatchIds = allMatchIds.filter((matchId) => !existing.has(matchId))
  deps.logger.info({ listed: allMatchIds.length, new: newMatchIds.length }, 'match ids collected')

  const playerIdByPuuid = new Map(players.map((player) => [player.puuid, player.id]))
  const matchesInserted = await ingestMatches(deps, {
    newMatchIds,
    platformByMatchId,
    playerIdByPuuid,
    failures,
  })

  if (failures.length === 0) {
    await advanceSyncCursor(deps, { playerIds: listedPlayerIds, runStartedAt })
  }
  const linked = await deps.matchesRepository.linkParticipantsToPlayers()
  if (linked > 0) deps.logger.info({ linked }, 'linked older participations to players')

  return { matchesInserted, failures }
}

interface CollectParams {
  players: ResolvedPlayer[]
  settings: SyncSettings
  failures: SyncFailure[]
}

async function collectMatchIds(
  deps: SyncMatchesDeps,
  { players, settings, failures }: CollectParams,
): Promise<{ platformByMatchId: Map<string, string>; listedPlayerIds: string[] }> {
  const platformByMatchId = new Map<string, string>()
  const listedPlayerIds: string[] = []

  for (const player of players) {
    try {
      const matchIds = await listPlayerMatchIds(deps, { player, settings })
      matchIds.forEach((matchId) => platformByMatchId.set(matchId, player.platform))
      listedPlayerIds.push(player.id)
    } catch (error) {
      const message = toErrorMessage(error)
      deps.logger.error({ playerId: player.id, err: message }, 'failed to list match ids')
      failures.push({ scope: `match-ids:${player.game_name}#${player.tag_line}`, message })
    }
  }
  return { platformByMatchId, listedPlayerIds }
}

/**
 * Lists the player's match ids for every tracked queue since the last sync (or the backfill
 * window). match-v5 filters by a single queue per call, so each queue is paged on its own, up to
 * maxMatchesPerPlayer ids per queue.
 */
async function listPlayerMatchIds(
  deps: SyncMatchesDeps,
  { player, settings }: { player: ResolvedPlayer; settings: SyncSettings },
): Promise<string[]> {
  const startTime = getStartTimeSeconds(player.last_synced_at, settings.backfillDays)
  const matchIds: string[] = []

  for (const queue of TRACKED_QUEUE_IDS) {
    let listed = 0
    while (listed < settings.maxMatchesPerPlayer) {
      const count = Math.min(MATCH_IDS_PAGE_SIZE, settings.maxMatchesPerPlayer - listed)
      const page = await deps.riotApi.getMatchIds(player.platform, player.puuid, {
        queue,
        startTime,
        start: listed,
        count,
      })
      matchIds.push(...page)
      listed += page.length
      if (page.length < count) break
    }
  }
  return matchIds
}

/** Epoch seconds to start listing from: last sync minus an overlap, or N days ago. */
export function getStartTimeSeconds(lastSyncedAt: string | null, backfillDays: number): number {
  const nowSeconds = Math.floor(Date.now() / 1000)
  if (!lastSyncedAt) return nowSeconds - backfillDays * SECONDS_PER_DAY
  return Math.floor(new Date(lastSyncedAt).getTime() / 1000) - SYNC_OVERLAP_SECONDS
}

interface IngestParams {
  newMatchIds: string[]
  platformByMatchId: Map<string, string>
  playerIdByPuuid: ReadonlyMap<string, string>
  failures: SyncFailure[]
}

async function ingestMatches(deps: SyncMatchesDeps, params: IngestParams): Promise<number> {
  let inserted = 0
  for (const matchId of params.newMatchIds) {
    try {
      const platform = params.platformByMatchId.get(matchId) ?? 'br1'
      const riotMatch = await deps.riotApi.getMatch(platform, matchId)
      await deps.matchesRepository.ingestMatch(mapMatch(riotMatch, params.playerIdByPuuid))
      inserted += 1
    } catch (error) {
      const message = toErrorMessage(error)
      deps.logger.error({ matchId, err: message }, 'failed to ingest match')
      params.failures.push({ scope: `match:${matchId}`, message })
    }
  }
  return inserted
}

async function advanceSyncCursor(
  deps: SyncMatchesDeps,
  { playerIds, runStartedAt }: { playerIds: string[]; runStartedAt: Date },
): Promise<void> {
  const lastSyncedAt = runStartedAt.toISOString()
  for (const playerId of playerIds) {
    await deps.playersRepository.update(playerId, { last_synced_at: lastSyncedAt })
  }
}
