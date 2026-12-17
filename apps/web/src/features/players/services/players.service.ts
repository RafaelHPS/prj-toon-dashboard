import { z } from 'zod'

import { assertQuerySucceeded, getSupabaseClient } from '@/services/supabase.client'

import type {
  Player,
  PlayerQueueStats,
  PlayerRank,
  RankHistoryPoint,
} from '@/features/players/types'

const rankedQueueTypeSchema = z.enum(['RANKED_SOLO_5x5', 'RANKED_FLEX_SR'])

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

const queueStatsSchema = z
  .object({
    player_id: z.string(),
    queue_id: z.number(),
    games: z.number(),
    wins: z.number(),
    kills: z.number(),
    deaths: z.number(),
    assists: z.number(),
    creep_score: z.number(),
    gold_earned: z.number(),
    damage_to_champions: z.number(),
    vision_score: z.number(),
    duration_seconds: z.number(),
    last_played_at: z.string().nullable(),
  })
  .transform((row): PlayerQueueStats => ({
    playerId: row.player_id,
    queueId: row.queue_id,
    games: row.games,
    wins: row.wins,
    kills: row.kills,
    deaths: row.deaths,
    assists: row.assists,
    creepScore: row.creep_score,
    goldEarned: row.gold_earned,
    damageToChampions: row.damage_to_champions,
    visionScore: row.vision_score,
    durationSeconds: row.duration_seconds,
    lastPlayedAt: row.last_played_at,
  }))

const currentRankSchema = z
  .object({
    player_id: z.string(),
    queue_type: rankedQueueTypeSchema,
    tier: z.string(),
    rank: z.string(),
    league_points: z.number(),
    wins: z.number(),
    losses: z.number(),
    captured_at: z.string(),
  })
  .transform((row): PlayerRank => ({
    playerId: row.player_id,
    queueType: row.queue_type,
    tier: row.tier,
    rank: row.rank,
    leaguePoints: row.league_points,
    wins: row.wins,
    losses: row.losses,
    capturedAt: row.captured_at,
  }))

const rankHistorySchema = z
  .object({
    queue_type: rankedQueueTypeSchema,
    tier: z.string(),
    rank: z.string(),
    league_points: z.number(),
    captured_at: z.string(),
  })
  .transform((row): RankHistoryPoint => ({
    queueType: row.queue_type,
    tier: row.tier,
    rank: row.rank,
    leaguePoints: row.league_points,
    capturedAt: row.captured_at,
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

/** Summed stats per player and queue for the whole group. */
export async function fetchPlayerQueueStats(): Promise<PlayerQueueStats[]> {
  const { data, error } = await getSupabaseClient().from('player_queue_stats').select('*')
  assertQuerySucceeded(error, 'as estatísticas')
  return z.array(queueStatsSchema).parse(data)
}

/** Latest Solo/Flex rank of every friend. */
export async function fetchCurrentRanks(): Promise<PlayerRank[]> {
  const { data, error } = await getSupabaseClient().from('player_current_ranks').select('*')
  assertQuerySucceeded(error, 'os elos')
  return z.array(currentRankSchema).parse(data)
}

/** LP history of one player, oldest first (for the chart). */
export async function fetchRankHistory(playerId: string): Promise<RankHistoryPoint[]> {
  const { data, error } = await getSupabaseClient()
    .from('ranked_snapshots')
    .select('queue_type, tier, rank, league_points, captured_at')
    .eq('player_id', playerId)
    .order('captured_at', { ascending: true })
  assertQuerySucceeded(error, 'o histórico de PDL')
  return z.array(rankHistorySchema).parse(data)
}
