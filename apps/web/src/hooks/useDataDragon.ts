import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS, STATIC_ASSET_STALE_TIME_MS } from '@/constants/query-keys.constants'
import { fetchLatestVersion, fetchSummonerSpells } from '@/services/data-dragon.service'

import type { SummonerSpellAsset } from '@/services/data-dragon.service'

export interface DataDragonAssets {
  version: string | undefined
  summonerSpells: ReadonlyMap<number, SummonerSpellAsset>
}

const EMPTY_SPELLS: ReadonlyMap<number, SummonerSpellAsset> = new Map()

/** Current Data Dragon version and summoner spell lookup, cached for a day. */
export function useDataDragon(): DataDragonAssets {
  const { data: version } = useQuery({
    queryKey: QUERY_KEYS.dataDragonVersion,
    queryFn: fetchLatestVersion,
    staleTime: STATIC_ASSET_STALE_TIME_MS,
  })
  const { data: summonerSpells } = useQuery({
    queryKey: QUERY_KEYS.summonerSpells(version ?? ''),
    queryFn: () => fetchSummonerSpells(version ?? ''),
    enabled: version !== undefined,
    staleTime: STATIC_ASSET_STALE_TIME_MS,
  })
  return { version, summonerSpells: summonerSpells ?? EMPTY_SPELLS }
}
