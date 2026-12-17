import { syncMatches } from '@ingest/sync/sync-matches.service'
import { syncPlayers } from '@ingest/sync/sync-players.service'
import { syncRanked } from '@ingest/sync/sync-ranked.service'
import { toErrorMessage } from '@ingest/sync/sync.types'

import type { SyncRunResult } from '@ingest/supabase/repositories.types'
import type { SyncDependencies, SyncFailure, SyncSettings } from '@ingest/sync/sync.types'

const MAX_ERROR_MESSAGE_LENGTH = 2_000

/**
 * Runs one full ingestion: players → matches → ranked, recording the outcome in `sync_runs`.
 * Partial failures do not abort the run; they mark it FAILED so the workflow turns red.
 */
export async function runSync(
  deps: SyncDependencies,
  settings: SyncSettings,
): Promise<SyncRunResult> {
  const runStartedAt = new Date()
  const syncRunId = await deps.syncRunsRepository.start()
  const logger = deps.logger.child({ syncRunId })
  logger.info('sync started')

  try {
    const result = await executeSteps({ ...deps, logger }, { settings, runStartedAt })
    await deps.syncRunsRepository.finish(syncRunId, result)
    logger.info({ ...result }, 'sync finished')
    return result
  } catch (error) {
    const result: SyncRunResult = {
      status: 'FAILED',
      matchesInserted: 0,
      errorMessage: truncate(toErrorMessage(error)),
    }
    await deps.syncRunsRepository.finish(syncRunId, result)
    throw error
  }
}

async function executeSteps(
  deps: SyncDependencies,
  { settings, runStartedAt }: { settings: SyncSettings; runStartedAt: Date },
): Promise<SyncRunResult> {
  const playersResult = await syncPlayers(deps)
  const matchesResult = await syncMatches(deps, {
    players: playersResult.players,
    runStartedAt,
    settings,
  })
  const rankedFailures = await syncRanked(deps, playersResult.players)

  const failures = [...playersResult.failures, ...matchesResult.failures, ...rankedFailures]
  return {
    status: failures.length === 0 ? 'SUCCESS' : 'FAILED',
    matchesInserted: matchesResult.matchesInserted,
    errorMessage: summarizeFailures(failures),
  }
}

function summarizeFailures(failures: SyncFailure[]): string | null {
  if (failures.length === 0) return null
  return truncate(failures.map((failure) => `${failure.scope}: ${failure.message}`).join('\n'))
}

function truncate(message: string): string {
  return message.length > MAX_ERROR_MESSAGE_LENGTH
    ? `${message.slice(0, MAX_ERROR_MESSAGE_LENGTH)}…`
    : message
}
