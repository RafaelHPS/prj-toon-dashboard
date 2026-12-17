import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS } from '@/constants/query-keys.constants'
import { fetchDuoStats } from '@/features/duos/services/duos.service'

import type { DuoStatsRow } from '@/features/duos/types'
import type { UseQueryResult } from '@tanstack/react-query'

export function useDuoStats(): UseQueryResult<DuoStatsRow[]> {
  return useQuery({ queryKey: QUERY_KEYS.duoStats, queryFn: fetchDuoStats })
}
