import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS } from '@/constants/query-keys.constants'
import { fetchMatchDetail, fetchRecentMatches } from '@/features/matches/services/matches.service'

import type { Match } from '@/features/matches/types'
import type { UseQueryResult } from '@tanstack/react-query'

export const RECENT_MATCHES_LIMIT = 20

export function useRecentMatches(
  playerId?: string,
  limit: number = RECENT_MATCHES_LIMIT,
): UseQueryResult<Match[]> {
  return useQuery({
    queryKey: QUERY_KEYS.recentMatches(limit, playerId),
    queryFn: () => fetchRecentMatches(playerId ? { limit, playerId } : { limit }),
  })
}

export function useMatchDetail(riotMatchId: string | undefined): UseQueryResult<Match | null> {
  return useQuery({
    queryKey: QUERY_KEYS.matchDetail(riotMatchId ?? ''),
    queryFn: () => fetchMatchDetail(riotMatchId ?? ''),
    enabled: riotMatchId !== undefined,
  })
}
