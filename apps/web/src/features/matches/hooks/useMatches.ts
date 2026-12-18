import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'

import { DEFAULT_QUEUE_FILTER, matchesQueueFilter } from '@/constants/queue-filter.constants'
import { QUERY_KEYS } from '@/constants/query-keys.constants'
import {
  fetchFriendParticipations,
  fetchMatchDetail,
} from '@/features/matches/services/matches.service'

import type { QueueFilter } from '@/constants/queue-filter.constants'
import type { FriendParticipation, Match } from '@/features/matches/types'
import type { UseQueryResult } from '@tanstack/react-query'

/**
 * Participations since a date, narrowed to a queue. Callers pass day-aligned dates so the cache
 * key is stable; the queue is applied with `select`, so switching it reuses the cached rows.
 */
export function useFriendParticipations(
  since: Date,
  queue: QueueFilter = DEFAULT_QUEUE_FILTER,
): UseQueryResult<FriendParticipation[]> {
  const sinceIso = since.toISOString()
  const selectQueue = useCallback(
    (rows: FriendParticipation[]) => rows.filter((row) => matchesQueueFilter(row.queueId, queue)),
    [queue],
  )
  return useQuery({
    queryKey: QUERY_KEYS.friendParticipations(sinceIso),
    queryFn: () => fetchFriendParticipations(new Date(sinceIso)),
    select: selectQueue,
  })
}

export function useMatchDetail(riotMatchId: string | undefined): UseQueryResult<Match | null> {
  return useQuery({
    queryKey: QUERY_KEYS.matchDetail(riotMatchId ?? ''),
    queryFn: () => fetchMatchDetail(riotMatchId ?? ''),
    enabled: riotMatchId !== undefined,
  })
}
