import { useMemo } from 'react'

import { QueueGroup, isQueueInGroup } from '@toon/shared'

import { useChampionStats } from '@/features/champions/hooks/useChampionStats'
import { useDuoStats } from '@/features/duos/hooks/useDuoStats'
import { summarizeDuos } from '@/features/duos/utils/duo-summary.util'
import { useRecentMatches } from '@/features/matches/hooks/useMatches'
import {
  getMaxKillsRecord,
  getRecentForm,
  getTogetherStats,
} from '@/features/matches/utils/match-insights.util'
import {
  useCurrentRanks,
  usePlayerQueueStats,
  usePlayers,
} from '@/features/players/hooks/usePlayers'
import { buildLeaderboard } from '@/features/players/utils/leaderboard.util'
import { summarizeStats, sumStatTotals } from '@/utils/stats.util'

import type { DuoSummary } from '@/features/duos/types'
import type { Match } from '@/features/matches/types'
import type { KillRecord, TogetherStats } from '@/features/matches/utils/match-insights.util'
import type { Player } from '@/features/players/types'
import type { LeaderboardEntry } from '@/features/players/utils/leaderboard.util'
import type { StatSummary } from '@/types/stats.types'

// Enough history to compute "last 5" for every friend and the group highlights.
const INSIGHTS_MATCH_LIMIT = 100
const HOME_MATCH_CARDS = 6

export interface GroupDashboard {
  isLoading: boolean
  error: Error | null
  playersById: ReadonlyMap<string, Player>
  leaderboard: LeaderboardEntry[]
  groupStats: StatSummary
  formByPlayerId: ReadonlyMap<string, boolean[]>
  recentMatches: Match[]
  together: TogetherStats
  maxKills: KillRecord | undefined
  bestDuo: DuoSummary | undefined
}

/** Combines every query the home page needs and derives its numbers for a queue filter. */
export function useGroupDashboard(queueGroup: QueueGroup): GroupDashboard {
  const players = usePlayers()
  const queueStats = usePlayerQueueStats()
  const ranks = useCurrentRanks()
  const championStats = useChampionStats()
  const duoStats = useDuoStats()
  const matches = useRecentMatches(undefined, INSIGHTS_MATCH_LIMIT)

  const queries = [players, queueStats, ranks, championStats, duoStats, matches]
  const isLoading = queries.some((query) => query.isLoading)
  const error = queries.find((query) => query.error)?.error ?? null

  const derived = useMemo(() => {
    const filteredMatches = (matches.data ?? []).filter((match) =>
      isQueueInGroup(match.queueId, queueGroup),
    )
    const playerList = players.data ?? []
    const filteredStats = (queueStats.data ?? []).filter((row) =>
      isQueueInGroup(row.queueId, queueGroup),
    )
    const duos = summarizeDuos(duoStats.data ?? [], queueGroup)

    return {
      playersById: new Map(playerList.map((player) => [player.id, player])),
      leaderboard: buildLeaderboard({
        players: playerList,
        queueStats: queueStats.data ?? [],
        ranks: ranks.data ?? [],
        championStats: championStats.data ?? [],
        queueGroup,
      }),
      groupStats: summarizeStats(sumStatTotals(filteredStats)),
      formByPlayerId: new Map(
        playerList.map((player) => [player.id, getRecentForm(filteredMatches, player.id)]),
      ),
      recentMatches: filteredMatches.slice(0, HOME_MATCH_CARDS),
      together: getTogetherStats(filteredMatches),
      maxKills: getMaxKillsRecord(filteredMatches),
      bestDuo: duos
        .filter((duo) => duo.games >= 3)
        .sort((first, second) => second.winRate - first.winRate)[0],
    }
  }, [
    players.data,
    queueStats.data,
    ranks.data,
    championStats.data,
    duoStats.data,
    matches.data,
    queueGroup,
  ])

  return { isLoading, error, ...derived }
}

export { QueueGroup }
