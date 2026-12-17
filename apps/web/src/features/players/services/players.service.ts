import { z } from 'zod'

import { assertQuerySucceeded, getSupabaseClient } from '@/services/supabase.client'

import type { Player } from '@/features/players/types'

const playerSchema = z
  .object({
    id: z.string(),
    game_name: z.string(),
    tag_line: z.string(),
    profile_icon_id: z.number().nullable(),
    summoner_level: z.number().nullable(),
  })
  .transform((row): Player => ({
    id: row.id,
    gameName: row.game_name,
    tagLine: row.tag_line,
    profileIconId: row.profile_icon_id,
    summonerLevel: row.summoner_level,
  }))

/** All tracked friends (the group is small, so it is fetched once and cached). */
export async function fetchPlayers(): Promise<Player[]> {
  const { data, error } = await getSupabaseClient()
    .from('players')
    .select('id, game_name, tag_line, profile_icon_id, summoner_level')
    .order('game_name')
  assertQuerySucceeded(error, 'os jogadores')
  return z.array(playerSchema).parse(data)
}
