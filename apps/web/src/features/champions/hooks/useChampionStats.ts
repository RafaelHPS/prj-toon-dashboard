import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS } from '@/constants/query-keys.constants'
import { fetchChampionStats } from '@/features/champions/services/champions.service'

import type { ChampionStatsRow } from '@/features/champions/types'
import type { UseQueryResult } from '@tanstack/react-query'

export function useChampionStats(playerId?: string): UseQueryResult<ChampionStatsRow[]> {
  return useQuery({
    queryKey: QUERY_KEYS.championStats(playerId),
    queryFn: () => fetchChampionStats(playerId),
  })
}
