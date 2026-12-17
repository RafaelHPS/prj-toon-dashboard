import type { RiotMatch, RiotParticipant, RiotTeam } from '@ingest/riot/riot.schemas'
import type { TableInsert } from '@toon/shared'

export type MatchRow = Omit<TableInsert<'matches'>, 'id' | 'created_at' | 'updated_at'>
export type ParticipantRow = Omit<
  TableInsert<'match_participants'>,
  'id' | 'match_id' | 'created_at' | 'updated_at'
>
export type TeamRow = Omit<
  TableInsert<'match_teams'>,
  'id' | 'match_id' | 'created_at' | 'updated_at'
>

export interface MappedMatch {
  match: MatchRow
  participants: ParticipantRow[]
  teams: TeamRow[]
}

const EMPTY_SLOT_ID = 0

/**
 * Converts a match-v5 DTO into database rows.
 * @param playerIdByPuuid - tracked friends, so their participations get `player_id` filled.
 */
export function mapMatch(
  riotMatch: RiotMatch,
  playerIdByPuuid: ReadonlyMap<string, string>,
): MappedMatch {
  const { info, metadata } = riotMatch

  return {
    match: {
      riot_match_id: metadata.matchId,
      platform_id: info.platformId,
      queue_id: info.queueId,
      game_mode: info.gameMode,
      game_version: info.gameVersion,
      game_start_at: new Date(info.gameStartTimestamp).toISOString(),
      game_duration_seconds: info.gameDuration,
      is_remake: info.participants.some((participant) => participant.gameEndedInEarlySurrender),
    },
    participants: info.participants.map((participant, index) =>
      mapParticipant(participant, index + 1, playerIdByPuuid),
    ),
    teams: info.teams.map(mapTeam),
  }
}

function mapParticipant(
  participant: RiotParticipant,
  participantIndex: number,
  playerIdByPuuid: ReadonlyMap<string, string>,
): ParticipantRow {
  return {
    player_id: playerIdByPuuid.get(participant.puuid) ?? null,
    puuid: participant.puuid,
    participant_index: participantIndex,
    riot_id_game_name: participant.riotIdGameName ?? null,
    riot_id_tag_line: participant.riotIdTagline ?? null,
    champion_id: participant.championId,
    champion_name: participant.championName,
    champion_level: participant.champLevel,
    team_id: participant.teamId,
    team_position: participant.teamPosition ?? '',
    is_win: participant.win,
    kills: participant.kills,
    deaths: participant.deaths,
    assists: participant.assists,
    total_minions_killed: participant.totalMinionsKilled,
    neutral_minions_killed: participant.neutralMinionsKilled,
    gold_earned: participant.goldEarned,
    total_damage_dealt_to_champions: participant.totalDamageDealtToChampions,
    vision_score: participant.visionScore,
    item_ids: getItemIds(participant),
    summoner_spell_ids: [participant.summoner1Id, participant.summoner2Id],
    augment_ids: getAugmentIds(participant),
    pentakills: participant.pentaKills,
  }
}

function mapTeam(team: RiotTeam): TeamRow {
  return {
    team_id: team.teamId,
    is_win: team.win,
    tower_kills: team.objectives?.tower?.kills ?? 0,
  }
}

/** Items 0–5 plus the trinket (item6), keeping empty slots out. */
function getItemIds(participant: RiotParticipant): number[] {
  return [
    participant.item0,
    participant.item1,
    participant.item2,
    participant.item3,
    participant.item4,
    participant.item5,
    participant.item6,
  ].filter((itemId) => itemId !== EMPTY_SLOT_ID)
}

/** Augments in pick order, without empty or missing slots. */
function getAugmentIds(participant: RiotParticipant): number[] {
  return [
    participant.playerAugment1,
    participant.playerAugment2,
    participant.playerAugment3,
    participant.playerAugment4,
    participant.playerAugment5,
    participant.playerAugment6,
  ].filter(
    (augmentId): augmentId is number => augmentId !== undefined && augmentId !== EMPTY_SLOT_ID,
  )
}
