export type RegionalRoute = 'americas' | 'europe' | 'asia' | 'sea'

// Source: https://developer.riotgames.com/docs/lol#routing-values
const REGIONAL_ROUTE_BY_PLATFORM: Readonly<Record<string, RegionalRoute>> = {
  br1: 'americas',
  la1: 'americas',
  la2: 'americas',
  na1: 'americas',
  euw1: 'europe',
  eun1: 'europe',
  tr1: 'europe',
  ru: 'europe',
  me1: 'europe',
  kr: 'asia',
  jp1: 'asia',
  oc1: 'sea',
  sg2: 'sea',
  tw2: 'sea',
  vn2: 'sea',
}

/**
 * Regional cluster used by account-v1 and match-v5 for a platform such as `br1`.
 * @throws Error for unknown platforms, so a typo never silently queries the wrong region.
 */
export function getRegionalRoute(platform: string): RegionalRoute {
  const route = REGIONAL_ROUTE_BY_PLATFORM[platform.toLowerCase()]
  if (!route) throw new Error(`Unknown Riot platform "${platform}"`)
  return route
}
