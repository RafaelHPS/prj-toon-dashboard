import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS, STATIC_ASSET_STALE_TIME_MS } from '@/constants/query-keys.constants'
import { fetchLatestVersion } from '@/services/data-dragon.service'

export interface DataDragonAssets {
  version: string | undefined
}

/** Current Data Dragon version (used to build image URLs), cached for a day. */
export function useDataDragon(): DataDragonAssets {
  const { data: version } = useQuery({
    queryKey: QUERY_KEYS.dataDragonVersion,
    queryFn: fetchLatestVersion,
    staleTime: STATIC_ASSET_STALE_TIME_MS,
  })
  return { version }
}
