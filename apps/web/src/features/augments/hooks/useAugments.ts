import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS, STATIC_ASSET_STALE_TIME_MS } from '@/constants/query-keys.constants'
import { fetchAugments } from '@/features/augments/services/augments.service'

import type { Augment } from '@/features/augments/types'

const EMPTY_CATALOG: ReadonlyMap<number, Augment> = new Map()

/** Augment catalog; an empty map while loading or if the request fails (rarity stays unknown). */
export function useAugments(): ReadonlyMap<number, Augment> {
  const { data } = useQuery({
    queryKey: QUERY_KEYS.augments,
    queryFn: fetchAugments,
    staleTime: STATIC_ASSET_STALE_TIME_MS,
  })
  return data ?? EMPTY_CATALOG
}
