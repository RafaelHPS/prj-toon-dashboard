import { hasRankChanged, mapLeagueEntries } from '@ingest/mappers/ranked.mapper'
import { toErrorMessage } from '@ingest/sync/sync.types'

import type { ResolvedPlayer, SyncDependencies, SyncFailure } from '@ingest/sync/sync.types'

type SyncRankedDeps = Pick<SyncDependencies, 'riotApi' | 'rankedRepository' | 'logger'>

/**
 * Stores a ranked snapshot per queue whenever tier/LP/W-L changed since the last one,
 * which builds the LP history without duplicating identical rows every run.
 */
export async function syncRanked(
  deps: SyncRankedDeps,
  players: ResolvedPlayer[],
): Promise<SyncFailure[]> {
  const failures: SyncFailure[] = []
  for (const player of players) {
    try {
      await syncPlayerRanked(deps, player)
    } catch (error) {
      const message = toErrorMessage(error)
      deps.logger.error({ playerId: player.id, err: message }, 'failed to sync ranked entries')
      failures.push({ scope: `ranked:${player.game_name}#${player.tag_line}`, message })
    }
  }
  return failures
}

async function syncPlayerRanked(deps: SyncRankedDeps, player: ResolvedPlayer): Promise<void> {
  const entries = await deps.riotApi.getLeagueEntriesByPuuid(player.platform, player.puuid)
  const candidates = mapLeagueEntries(player.id, entries)
  const latest = await deps.rankedRepository.findLatestByPlayer(player.id)

  const changed = candidates.filter((candidate) =>
    hasRankChanged(
      candidate,
      latest.find((snapshot) => snapshot.queue_type === candidate.queue_type),
    ),
  )
  await deps.rankedRepository.insertMany(changed)
}
