import type { RiotMatch, RiotParticipant } from '@ingest/riot/riot.schemas'
import type { TableInsert } from '@toon/shared'

export type MatchRow = Omit<TableInsert<'matches'>, 'id' | 'created_at' | 'updated_at'>
export type ParticipantRow = Omit<
  TableInsert<'match_participants'>,
  'id' | 'match_id' | 'created_at' | 'updated_at'
>

export interface MappedMatch {
  match: MatchRow
  participants: ParticipantRow[]
}

const ARENA_GAME_MODE = 'CHERRY'
const EMPTY_ITEM_ID = 0

/**
 * Converts a match-v5 DTO into database rows.
 * @param playerIdByPuuid - tracked friends, so their participations get `player_id` filled.
 */
export function mapMatch(
  riotMatch: RiotMatch,
  playerIdByPuuid: ReadonlyMap<string, string>,
): MappedMatch {
  const { info, metadata } = riotMatch
  const isArena = info.gameMode === ARENA_GAME_MODE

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
      mapParticipant({ participant, participantIndex: index + 1, isArena, playerIdByPuuid }),
    ),
  }
}

interface MapParticipantParams {
  participant: RiotParticipant
  participantIndex: number
  isArena: boolean
  playerIdByPuuid: ReadonlyMap<string, string>
}

function mapParticipant({
  participant,
  participantIndex,
  isArena,
  playerIdByPuuid,
}: MapParticipantParams): ParticipantRow {
  return {
    player_id: playerIdByPuuid.get(participant.puuid) ?? null,
    puuid: participant.puuid,
    participant_index: participantIndex,
    riot_id_game_name: participant.riotIdGameName ?? null,
    riot_id_tag_line: participant.riotIdTagline ?? null,
    champion_id: participant.championId,
    champion_name: participant.championName,
    champion_level: participant.champLevel,
    // Arena has 8 duos sharing teamId; the sub-team identifies who actually played together.
    team_id: isArena ? (participant.playerSubteamId ?? participant.teamId) : participant.teamId,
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
  ].filter((itemId) => itemId !== EMPTY_ITEM_ID)
}
