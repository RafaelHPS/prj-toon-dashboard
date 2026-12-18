import { toRiotIdSlug } from '@toon/shared'

import { DEFAULT_PERIOD, PERIOD_SEARCH_PARAM } from '@/constants/period.constants'
import { DEFAULT_QUEUE_FILTER, QUEUE_FILTER_SEARCH_PARAM } from '@/constants/queue-filter.constants'

import type { StatsPeriod } from '@/constants/period.constants'
import type { QueueFilter } from '@/constants/queue-filter.constants'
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

/** Keeps the selected period and queue when linking between stats pages. */
export function withStatsFilters(
  path: string,
  period: StatsPeriod,
  queue: QueueFilter = DEFAULT_QUEUE_FILTER,
): string {
  const params = new URLSearchParams()
  if (period !== DEFAULT_PERIOD) params.set(PERIOD_SEARCH_PARAM, period)
  if (queue !== DEFAULT_QUEUE_FILTER) params.set(QUEUE_FILTER_SEARCH_PARAM, queue)
  const search = params.toString()
  return search ? `${path}?${search}` : path
}
