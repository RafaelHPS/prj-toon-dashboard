import { toRiotIdSlug } from '@toon/shared'

import type { RiotId } from '@toon/shared'

export const ROUTES = {
  home: '/',
  champions: '/champions',
  player: '/players/:riotIdSlug',
  match: '/matches/:riotMatchId',
} as const

export function getPlayerPath(riotId: RiotId): string {
  return `/players/${toRiotIdSlug(riotId)}`
}

export function getMatchPath(riotMatchId: string): string {
  return `/matches/${encodeURIComponent(riotMatchId)}`
}
