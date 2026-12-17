import { z } from 'zod'

import { assertQuerySucceeded, getSupabaseClient } from '@/services/supabase.client'

import type { DuoStatsRow } from '@/features/duos/types'

const duoStatsSchema = z
  .object({
    player_id: z.string(),
    partner_id: z.string(),
    queue_id: z.number(),
    games: z.number(),
    wins: z.number(),
    last_played_at: z.string().nullable(),
  })
  .transform((row): DuoStatsRow => ({
    playerId: row.player_id,
    partnerId: row.partner_id,
    queueId: row.queue_id,
    games: row.games,
    wins: row.wins,
    lastPlayedAt: row.last_played_at,
  }))

/** Games played together on the same team, per pair of friends and queue. */
export async function fetchDuoStats(): Promise<DuoStatsRow[]> {
  const { data, error } = await getSupabaseClient().from('duo_stats').select('*')
  assertQuerySucceeded(error, 'as duplas')
  return z.array(duoStatsSchema).parse(data)
}
