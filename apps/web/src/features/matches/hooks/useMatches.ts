import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS } from '@/constants/query-keys.constants'
import {
  fetchFriendParticipations,
  fetchMatchDetail,
} from '@/features/matches/services/matches.service'

import type { FriendParticipation, Match } from '@/features/matches/types'
import type { UseQueryResult } from '@tanstack/react-query'

/** Participations since a date; callers pass day-aligned dates so the cache key is stable. */
export function useFriendParticipations(since: Date): UseQueryResult<FriendParticipation[]> {
  const sinceIso = since.toISOString()
  return useQuery({
    queryKey: QUERY_KEYS.friendParticipations(sinceIso),
    queryFn: () => fetchFriendParticipations(new Date(sinceIso)),
  })
}

export function useMatchDetail(riotMatchId: string | undefined): UseQueryResult<Match | null> {
  return useQuery({
    queryKey: QUERY_KEYS.matchDetail(riotMatchId ?? ''),
    queryFn: () => fetchMatchDetail(riotMatchId ?? ''),
    enabled: riotMatchId !== undefined,
  })
}
