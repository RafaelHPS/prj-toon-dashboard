import { useMemo } from 'react'

import { useChampionStats } from '@/features/champions/hooks/useChampionStats'
import { useRecentMatches } from '@/features/matches/hooks/useMatches'
import { usePlayerBySlug } from '@/features/players/hooks/usePlayerBySlug'
import {
  useCurrentRanks,
  usePlayerQueueStats,
  usePlayers,
  useRankHistory,
} from '@/features/players/hooks/usePlayers'

import type { ChampionStatsRow } from '@/features/champions/types'
import type { Match } from '@/features/matches/types'
import type { Player, PlayerRank, RankHistoryPoint } from '@/features/players/types'

const PROFILE_MATCH_LIMIT = 30

export interface PlayerProfile {
  isLoading: boolean
  error: Error | null
  player: Player | undefined
  playersById: ReadonlyMap<string, Player>
  ranks: PlayerRank[]
  rankHistory: RankHistoryPoint[]
  championStats: ChampionStatsRow[]
  matches: Match[]
  lastPlayedAt: string | null
  mainChampionName: string | undefined
}

/** Everything the player page shows, resolved from the route slug. */
export function usePlayerProfile(slug: string | undefined): PlayerProfile {
  const { player, isLoading: isPlayerLoading, error: playerError } = usePlayerBySlug(slug)
  const players = usePlayers()
  const ranks = useCurrentRanks()
  const queueStats = usePlayerQueueStats()
  const rankHistory = useRankHistory(player?.id)
  const championStats = useChampionStats(player?.id)
  const matches = useRecentMatches(player?.id, PROFILE_MATCH_LIMIT)

  const playerQueries = [rankHistory, championStats, matches]
  const isLoading =
    isPlayerLoading || (player !== undefined && playerQueries.some((query) => query.isLoading))
  const error =
    playerError ?? [ranks, queueStats, ...playerQueries].find((query) => query.error)?.error ?? null

  const derived = useMemo(() => {
    const playerId = player?.id
    const lastPlayedAt = (queueStats.data ?? [])
      .filter((row) => row.playerId === playerId && row.lastPlayedAt !== null)
      .map((row) => row.lastPlayedAt ?? '')
      .sort()
      .at(-1)
    const gamesByChampion = new Map<string, number>()
    ;(championStats.data ?? []).forEach((row) => {
      gamesByChampion.set(
        row.championName,
        (gamesByChampion.get(row.championName) ?? 0) + row.games,
      )
    })
    return {
      playersById: new Map((players.data ?? []).map((candidate) => [candidate.id, candidate])),
      ranks: (ranks.data ?? []).filter((rank) => rank.playerId === playerId),
      lastPlayedAt: lastPlayedAt ?? null,
      mainChampionName: [...gamesByChampion].sort((first, second) => second[1] - first[1])[0]?.[0],
    }
  }, [player?.id, players.data, ranks.data, queueStats.data, championStats.data])

  return {
    isLoading,
    error,
    player,
    rankHistory: rankHistory.data ?? [],
    championStats: championStats.data ?? [],
    matches: matches.data ?? [],
    ...derived,
  }
}
