import { z } from 'zod'

import { assertQuerySucceeded, getSupabaseClient } from '@/services/supabase.client'

import type { Match, MatchParticipant } from '@/features/matches/types'

const PARTICIPANT_COLUMNS = [
  'player_id',
  'puuid',
  'participant_index',
  'riot_id_game_name',
  'riot_id_tag_line',
  'champion_id',
  'champion_name',
  'champion_level',
  'team_id',
  'team_position',
  'is_win',
  'kills',
  'deaths',
  'assists',
  'total_minions_killed',
  'neutral_minions_killed',
  'gold_earned',
  'total_damage_dealt_to_champions',
  'vision_score',
  'item_ids',
  'summoner_spell_ids',
].join(', ')

const MATCH_COLUMNS =
  'id, riot_match_id, queue_id, game_mode, game_start_at, game_duration_seconds, is_remake'

const participantSchema = z
  .object({
    player_id: z.string().nullable(),
    puuid: z.string(),
    participant_index: z.number(),
    riot_id_game_name: z.string().nullable(),
    riot_id_tag_line: z.string().nullable(),
    champion_id: z.number(),
    champion_name: z.string(),
    champion_level: z.number(),
    team_id: z.number(),
    team_position: z.string(),
    is_win: z.boolean(),
    kills: z.number(),
    deaths: z.number(),
    assists: z.number(),
    total_minions_killed: z.number(),
    neutral_minions_killed: z.number(),
    gold_earned: z.number(),
    total_damage_dealt_to_champions: z.number(),
    vision_score: z.number(),
    item_ids: z.array(z.number()),
    summoner_spell_ids: z.array(z.number()),
  })
  .transform((row): MatchParticipant => ({
    playerId: row.player_id,
    puuid: row.puuid,
    participantIndex: row.participant_index,
    riotIdGameName: row.riot_id_game_name,
    riotIdTagLine: row.riot_id_tag_line,
    championId: row.champion_id,
    championName: row.champion_name,
    championLevel: row.champion_level,
    teamId: row.team_id,
    teamPosition: row.team_position,
    isWin: row.is_win,
    kills: row.kills,
    deaths: row.deaths,
    assists: row.assists,
    creepScore: row.total_minions_killed + row.neutral_minions_killed,
    goldEarned: row.gold_earned,
    damageToChampions: row.total_damage_dealt_to_champions,
    visionScore: row.vision_score,
    itemIds: row.item_ids,
    summonerSpellIds: row.summoner_spell_ids,
  }))

const matchSchema = z
  .object({
    id: z.string(),
    riot_match_id: z.string(),
    queue_id: z.number(),
    game_mode: z.string(),
    game_start_at: z.string(),
    game_duration_seconds: z.number(),
    is_remake: z.boolean(),
    match_participants: z.array(participantSchema),
  })
  .transform((row): Match => ({
    id: row.id,
    riotMatchId: row.riot_match_id,
    queueId: row.queue_id,
    gameMode: row.game_mode,
    gameStartAt: row.game_start_at,
    durationSeconds: row.game_duration_seconds,
    isRemake: row.is_remake,
    participants: [...row.match_participants].sort(
      (first, second) => first.participantIndex - second.participantIndex,
    ),
  }))

export interface RecentMatchesQuery {
  limit: number
  /** Restrict to matches of one friend (other friends in those matches are still embedded). */
  playerId?: string
}

/** Most recent matches, each with the tracked friends who played in it. */
export async function fetchRecentMatches({
  limit,
  playerId,
}: RecentMatchesQuery): Promise<Match[]> {
  // `focus` is a second, inner-joined embed used only to filter by player, so the visible
  // `match_participants` embed can still list every friend of that match.
  const select = playerId
    ? `${MATCH_COLUMNS}, focus:match_participants!inner(player_id), match_participants(${PARTICIPANT_COLUMNS})`
    : `${MATCH_COLUMNS}, match_participants!inner(${PARTICIPANT_COLUMNS})`

  let query = getSupabaseClient()
    .from('matches')
    .select(select)
    .not('match_participants.player_id', 'is', null)
    .order('game_start_at', { ascending: false })
    .limit(limit)
  if (playerId) query = query.eq('focus.player_id', playerId)

  const { data, error } = await query
  assertQuerySucceeded(error, 'as partidas')
  return z.array(matchSchema).parse(data)
}

/** One match with all ten participants, or null when the id is unknown. */
export async function fetchMatchDetail(riotMatchId: string): Promise<Match | null> {
  const { data, error } = await getSupabaseClient()
    .from('matches')
    .select(`${MATCH_COLUMNS}, match_participants(${PARTICIPANT_COLUMNS})`)
    .eq('riot_match_id', riotMatchId)
    .maybeSingle()
  assertQuerySucceeded(error, 'a partida')
  return data === null ? null : matchSchema.parse(data)
}
