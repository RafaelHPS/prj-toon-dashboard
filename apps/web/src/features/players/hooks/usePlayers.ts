import { useQuery } from '@tanstack/react-query'

import { QUERY_KEYS } from '@/constants/query-keys.constants'
import { fetchPlayers } from '@/features/players/services/players.service'

import type { Player } from '@/features/players/types'
import type { UseQueryResult } from '@tanstack/react-query'

export function usePlayers(): UseQueryResult<Player[]> {
  return useQuery({ queryKey: QUERY_KEYS.players, queryFn: fetchPlayers })
}
