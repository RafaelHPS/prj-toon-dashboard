import type { RiotLeagueEntry } from '@ingest/riot/riot.schemas'
import type { TableInsert, TableRow } from '@toon/shared'

export type RankedSnapshotRow = Omit<
  TableInsert<'ranked_snapshots'>,
  'id' | 'captured_at' | 'created_at' | 'updated_at'
>

type ComparableSnapshot = Pick<
  TableRow<'ranked_snapshots'>,
  'queue_type' | 'tier' | 'rank' | 'league_points' | 'wins' | 'losses'
>

export const TRACKED_RANKED_QUEUES: ReadonlySet<string> = new Set([
  'RANKED_SOLO_5x5',
  'RANKED_FLEX_SR',
])

/** Maps league-v4 entries of the ranked queues we track into snapshot rows. */
export function mapLeagueEntries(
  playerId: string,
  entries: RiotLeagueEntry[],
): RankedSnapshotRow[] {
  return entries
    .filter((entry) => TRACKED_RANKED_QUEUES.has(entry.queueType))
    .map((entry) => ({
      player_id: playerId,
      queue_type: entry.queueType,
      tier: entry.tier,
      rank: entry.rank,
      league_points: entry.leaguePoints,
      wins: entry.wins,
      losses: entry.losses,
    }))
}

/** True when the snapshot differs from the latest stored one for the same queue. */
export function hasRankChanged(
  candidate: ComparableSnapshot,
  latest: ComparableSnapshot | undefined,
): boolean {
  if (!latest) return true
  return (
    candidate.tier !== latest.tier ||
    candidate.rank !== latest.rank ||
    candidate.league_points !== latest.league_points ||
    candidate.wins !== latest.wins ||
    candidate.losses !== latest.losses
  )
}
