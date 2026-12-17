import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS } from '@/constants/query-keys.constants'
import {
  fetchCurrentRanks,
  fetchPlayerQueueStats,
  fetchPlayers,
  fetchRankHistory,
} from '@/features/players/services/players.service'

import type {
  Player,
  PlayerQueueStats,
  PlayerRank,
  RankHistoryPoint,
} from '@/features/players/types'
import type { UseQueryResult } from '@tanstack/react-query'

export function usePlayers(): UseQueryResult<Player[]> {
  return useQuery({ queryKey: QUERY_KEYS.players, queryFn: fetchPlayers })
}

export function usePlayerQueueStats(): UseQueryResult<PlayerQueueStats[]> {
  return useQuery({ queryKey: QUERY_KEYS.playerQueueStats, queryFn: fetchPlayerQueueStats })
}

export function useCurrentRanks(): UseQueryResult<PlayerRank[]> {
  return useQuery({ queryKey: QUERY_KEYS.currentRanks, queryFn: fetchCurrentRanks })
}

export function useRankHistory(playerId: string | undefined): UseQueryResult<RankHistoryPoint[]> {
  return useQuery({
    queryKey: QUERY_KEYS.rankHistory(playerId ?? ''),
    queryFn: () => fetchRankHistory(playerId ?? ''),
    enabled: playerId !== undefined,
  })
}
