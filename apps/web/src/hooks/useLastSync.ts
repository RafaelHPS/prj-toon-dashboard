import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS } from '@/constants/query-keys.constants'
import { fetchLastSync } from '@/services/sync-status.service'

import type { SyncStatus } from '@/services/sync-status.service'
import type { UseQueryResult } from '@tanstack/react-query'

export function useLastSync(): UseQueryResult<SyncStatus | null> {
  return useQuery({ queryKey: QUERY_KEYS.lastSync, queryFn: fetchLastSync })
}
