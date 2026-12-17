import type { Match, MatchParticipant } from '@/features/matches/types'

export interface TogetherStats {
  games: number
  wins: number
}

export interface KillRecord {
  playerId: string
  kills: number
  championName: string
  riotMatchId: string
}

/** Participants that are tracked friends (player_id set). */
export function getFriendParticipants(match: Match): MatchParticipant[] {
  return match.participants.filter((participant) => participant.playerId !== null)
}

/**
 * Result from the group's point of view: the result of the team with most friends
 * (ties — friends on both sides — resolve to the first friend's team).
 */
export function getGroupResult(match: Match): boolean {
  const friends = getFriendParticipants(match)
  const winners = friends.filter((participant) => participant.isWin).length
  if (winners * 2 === friends.length) return friends[0]?.isWin ?? false
  return winners * 2 > friends.length
}

/** Last N results of one friend, most recent first (remakes ignored). */
export function getRecentForm(matches: readonly Match[], playerId: string, limit = 5): boolean[] {
  return matches
    .filter((match) => !match.isRemake)
    .flatMap((match) =>
      match.participants.filter((participant) => participant.playerId === playerId),
    )
    .slice(0, limit)
    .map((participant) => participant.isWin)
}

/** Matches with two or more friends on the same team, and how many of them were won. */
export function getTogetherStats(matches: readonly Match[]): TogetherStats {
  return matches
    .filter((match) => !match.isRemake && hasFriendsOnSameTeam(match))
    .reduce<TogetherStats>(
      (stats, match) => ({
        games: stats.games + 1,
        wins: stats.wins + (getGroupResult(match) ? 1 : 0),
      }),
      { games: 0, wins: 0 },
    )
}

function hasFriendsOnSameTeam(match: Match): boolean {
  const teamCounts = new Map<number, number>()
  getFriendParticipants(match).forEach((participant) => {
    teamCounts.set(participant.teamId, (teamCounts.get(participant.teamId) ?? 0) + 1)
  })
  return [...teamCounts.values()].some((count) => count >= 2)
}

/** Most kills by a friend in a single match. */
export function getMaxKillsRecord(matches: readonly Match[]): KillRecord | undefined {
  let record: KillRecord | undefined
  matches.forEach((match) => {
    getFriendParticipants(match).forEach((participant) => {
      if (participant.playerId === null) return
      if (record && participant.kills <= record.kills) return
      record = {
        playerId: participant.playerId,
        kills: participant.kills,
        championName: participant.championName,
        riotMatchId: match.riotMatchId,
      }
    })
  })
  return record
}

/** "9/2/11" */
export function formatKdaLine({
  kills,
  deaths,
  assists,
}: Pick<MatchParticipant, 'kills' | 'deaths' | 'assists'>): string {
  return `${kills}/${deaths}/${assists}`
}
