import { toRiotIdSlug } from '@toon/shared'

import { DEFAULT_PERIOD, PERIOD_SEARCH_PARAM } from '@/constants/period.constants'

import type { StatsPeriod } from '@/constants/period.constants'
import type { RiotId } from '@toon/shared'

export const ROUTES = {
  home: '/',
  players: '/players',
  player: '/players/:riotIdSlug',
  match: '/matches/:riotMatchId',
  formations: '/formations',
} as const

export function getPlayerPath(riotId: RiotId): string {
  return `/players/${toRiotIdSlug(riotId)}`
}

/** Search param that tells the match page which profile the user came from. */
export const MATCH_VIEWER_SEARCH_PARAM = 'jogador'

export function getMatchPath(riotMatchId: string, viewer?: RiotId): string {
  const path = `/matches/${encodeURIComponent(riotMatchId)}`
  return viewer ? `${path}?${MATCH_VIEWER_SEARCH_PARAM}=${toRiotIdSlug(viewer)}` : path
}

/** Keeps the selected period when linking between stats pages. */
export function withPeriod(path: string, period: StatsPeriod): string {
  return period === DEFAULT_PERIOD ? path : `${path}?${PERIOD_SEARCH_PARAM}=${period}`
}
