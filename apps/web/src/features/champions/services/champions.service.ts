import { z } from 'zod'

import { assertQuerySucceeded, getSupabaseClient } from '@/services/supabase.client'

import type { ChampionStatsRow } from '@/features/champions/types'

const championStatsSchema = z
  .object({
    player_id: z.string(),
    queue_id: z.number(),
    champion_id: z.number(),
    champion_name: z.string(),
    games: z.number(),
    wins: z.number(),
    kills: z.number(),
    deaths: z.number(),
    assists: z.number(),
    creep_score: z.number(),
    duration_seconds: z.number(),
  })
  .transform((row): ChampionStatsRow => ({
    playerId: row.player_id,
    queueId: row.queue_id,
    championId: row.champion_id,
    championName: row.champion_name,
    games: row.games,
    wins: row.wins,
    kills: row.kills,
    deaths: row.deaths,
    assists: row.assists,
    creepScore: row.creep_score,
    durationSeconds: row.duration_seconds,
  }))

/** Champion stats per player and queue (optionally for a single friend). */
export async function fetchChampionStats(playerId?: string): Promise<ChampionStatsRow[]> {
  let query = getSupabaseClient().from('player_champion_stats').select('*')
  if (playerId) query = query.eq('player_id', playerId)
  const { data, error } = await query
  assertQuerySucceeded(error, 'as estatísticas de campeões')
  return z.array(championStatsSchema).parse(data)
}
