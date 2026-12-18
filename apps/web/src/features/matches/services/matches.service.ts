import { z } from 'zod'

import { assertQuerySucceeded, getSupabaseClient } from '@/services/supabase.client'

import type {
  FriendParticipation,
  Match,
  MatchParticipant,
  MatchTeam,
} from '@/features/matches/types'

/** PostgREST caps each response (1000 rows by default on Supabase), so lists are paginated. */
export const PAGE_SIZE = 1_000
/** Safety net: a season of a small group is a few thousand rows; never loop forever. */
const MAX_PAGES = 50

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
  'is_win',
  'kills',
  'deaths',
  'assists',
  'total_minions_killed',
  'neutral_minions_killed',
  'gold_earned',
  'total_damage_dealt_to_champions',
  'pentakills',
  'item_ids',
  'augment_ids',
].join(', ')

const MATCH_COLUMNS =
  'id, riot_match_id, queue_id, game_version, game_start_at, game_duration_seconds, is_remake'

const PARTICIPATION_COLUMNS = [
  'match_id',
  'riot_match_id',
  'game_start_at',
  'game_duration_seconds',
  'player_id',
  'champion_id',
  'champion_name',
  'team_id',
  'is_win',
  'kills',
  'deaths',
  'assists',
  'creep_score',
  'gold_earned',
  'damage_to_champions',
  'pentakills',
  'item_ids',
  'augment_ids',
  'teammate_player_ids',
  'queue_id',
].join(', ')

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
    is_win: z.boolean(),
    kills: z.number(),
    deaths: z.number(),
    assists: z.number(),
    total_minions_killed: z.number(),
    neutral_minions_killed: z.number(),
    gold_earned: z.number(),
    total_damage_dealt_to_champions: z.number(),
    pentakills: z.number(),
    item_ids: z.array(z.number()),
    augment_ids: z.array(z.number()),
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
    isWin: row.is_win,
    kills: row.kills,
    deaths: row.deaths,
    assists: row.assists,
    creepScore: row.total_minions_killed + row.neutral_minions_killed,
    goldEarned: row.gold_earned,
    damageToChampions: row.total_damage_dealt_to_champions,
    pentakills: row.pentakills,
    itemIds: row.item_ids,
    augmentIds: row.augment_ids,
  }))

const teamSchema = z
  .object({ team_id: z.number(), is_win: z.boolean(), tower_kills: z.number() })
  .transform((row): MatchTeam => ({
    teamId: row.team_id,
    isWin: row.is_win,
    towerKills: row.tower_kills,
  }))

const matchSchema = z
  .object({
    id: z.string(),
    riot_match_id: z.string(),
    queue_id: z.number(),
    game_version: z.string(),
    game_start_at: z.string(),
    game_duration_seconds: z.number(),
    is_remake: z.boolean(),
    match_participants: z.array(participantSchema),
    match_teams: z.array(teamSchema),
  })
  .transform((row): Match => ({
    id: row.id,
    riotMatchId: row.riot_match_id,
    queueId: row.queue_id,
    gameVersion: row.game_version,
    gameStartAt: row.game_start_at,
    durationSeconds: row.game_duration_seconds,
    isRemake: row.is_remake,
    participants: row.match_participants.toSorted(
      (first, second) => first.participantIndex - second.participantIndex,
    ),
    teams: row.match_teams.toSorted((first, second) => first.teamId - second.teamId),
  }))

const participationSchema = z
  .object({
    match_id: z.string(),
    riot_match_id: z.string(),
    game_start_at: z.string(),
    game_duration_seconds: z.number(),
    player_id: z.string(),
    champion_id: z.number(),
    champion_name: z.string(),
    team_id: z.number(),
    is_win: z.boolean(),
    kills: z.number(),
    deaths: z.number(),
    assists: z.number(),
    creep_score: z.number(),
    gold_earned: z.number(),
    damage_to_champions: z.number(),
    pentakills: z.number(),
    item_ids: z.array(z.number()),
    augment_ids: z.array(z.number()),
    teammate_player_ids: z.array(z.string()),
    queue_id: z.number(),
  })
  .transform((row): FriendParticipation => ({
    matchId: row.match_id,
    riotMatchId: row.riot_match_id,
    queueId: row.queue_id,
    gameStartAt: row.game_start_at,
    durationSeconds: row.game_duration_seconds,
    playerId: row.player_id,
    championId: row.champion_id,
    championName: row.champion_name,
    teamId: row.team_id,
    isWin: row.is_win,
    kills: row.kills,
    deaths: row.deaths,
    assists: row.assists,
    creepScore: row.creep_score,
    goldEarned: row.gold_earned,
    damageToChampions: row.damage_to_champions,
    pentakills: row.pentakills,
    itemIds: row.item_ids,
    augmentIds: row.augment_ids,
    teammatePlayerIds: row.teammate_player_ids,
  }))

/**
 * Every participation of the friends in a tracked queue since a date, newest first.
 * All group statistics are computed from these rows in `features/*\/utils`.
 */
export async function fetchFriendParticipations(since: Date): Promise<FriendParticipation[]> {
  const rows: FriendParticipation[] = []
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const from = page * PAGE_SIZE
    const { data, error } = await getSupabaseClient()
      .from('friend_participations')
      .select(PARTICIPATION_COLUMNS)
      .gte('game_start_at', since.toISOString())
      .order('game_start_at', { ascending: false })
      .order('match_id')
      .order('player_id')
      .range(from, from + PAGE_SIZE - 1)
    assertQuerySucceeded(error, 'as partidas')
    const pageRows = z.array(participationSchema).parse(data)
    rows.push(...pageRows)
    if (pageRows.length < PAGE_SIZE) break
  }
  return rows
}

/** One match with all ten participants and both teams, or null when the id is unknown. */
export async function fetchMatchDetail(riotMatchId: string): Promise<Match | null> {
  const { data, error } = await getSupabaseClient()
    .from('matches')
    .select(
      `${MATCH_COLUMNS}, match_participants(${PARTICIPANT_COLUMNS}), match_teams(team_id, is_win, tower_kills)`,
    )
    .eq('riot_match_id', riotMatchId)
    .maybeSingle()
  assertQuerySucceeded(error, 'a partida')
  return data === null ? null : matchSchema.parse(data)
}
