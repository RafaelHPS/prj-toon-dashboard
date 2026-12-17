import { fromRiotIdSlug } from '@toon/shared'

import { usePlayers } from '@/features/players/hooks/usePlayers'

import type { Player } from '@/features/players/types'

export interface PlayerBySlugResult {
  player: Player | undefined
  isLoading: boolean
  error: Error | null
}

/**
 * Resolves a route slug (`GameName-TAG`) against the cached player list. The group is small,
 * so matching in memory avoids building an ILIKE filter from user-controlled URL input.
 */
export function usePlayerBySlug(slug: string | undefined): PlayerBySlugResult {
  const { data: players, isLoading, error } = usePlayers()
  const riotId = slug ? fromRiotIdSlug(slug) : null

  const player = riotId
    ? players?.find(
        (candidate) =>
          candidate.gameName.toLowerCase() === riotId.gameName.toLowerCase() &&
          candidate.tagLine.toLowerCase() === riotId.tagLine.toLowerCase(),
      )
    : undefined

  return { player, isLoading, error }
}
