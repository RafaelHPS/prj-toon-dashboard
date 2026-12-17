import { isQueueInGroup } from '@toon/shared'

import type { DuoStatsRow, DuoSummary } from '@/features/duos/types'
import type { QueueGroup } from '@toon/shared'

/** Merges the per-queue duo rows of the selected group, most played pairs first. */
export function summarizeDuos(rows: readonly DuoStatsRow[], queueGroup: QueueGroup): DuoSummary[] {
  const byPair = new Map<string, DuoSummary>()

  rows
    .filter((row) => isQueueInGroup(row.queueId, queueGroup))
    .forEach((row) => {
      const pairKey = `${row.playerId}:${row.partnerId}`
      const current = byPair.get(pairKey)
      const games = (current?.games ?? 0) + row.games
      const wins = (current?.wins ?? 0) + row.wins
      byPair.set(pairKey, {
        playerId: row.playerId,
        partnerId: row.partnerId,
        games,
        wins,
        winRate: wins / games,
        lastPlayedAt: latestDate(current?.lastPlayedAt ?? null, row.lastPlayedAt),
      })
    })

  return [...byPair.values()].sort(
    (first, second) => second.games - first.games || second.winRate - first.winRate,
  )
}

function latestDate(first: string | null, second: string | null): string | null {
  if (!first) return second
  if (!second) return first
  return first > second ? first : second
}
