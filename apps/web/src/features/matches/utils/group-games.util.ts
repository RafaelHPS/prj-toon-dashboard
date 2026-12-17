import { groupBy } from '@/utils/stats.util'

import type { FriendParticipation, GroupGame } from '@/features/matches/types'

/** Name of a formation by the number of friends on the same team. */
export function getFormationLabel(size: number): string {
  switch (size) {
    case 1:
      return 'Sem o grupo'
    case 2:
      return 'Dupla'
    case 3:
      return 'Trio'
    case 4:
      return 'Quarteto'
    default:
      return 'Quinteto'
  }
}

/**
 * Collapses participations into group games (one per match and team), newest first.
 * Friends on opposite teams of the same match become two separate group games.
 */
export function toGroupGames(participations: readonly FriendParticipation[]): GroupGame[] {
  const byMatchAndTeam = groupBy(participations, (row) => `${row.matchId}:${row.teamId}`)
  return [...byMatchAndTeam.values()]
    .map((members): GroupGame => {
      const [first] = members
      if (!first) throw new Error('group without members')
      return {
        matchId: first.matchId,
        riotMatchId: first.riotMatchId,
        teamId: first.teamId,
        gameStartAt: first.gameStartAt,
        durationSeconds: first.durationSeconds,
        isWin: first.isWin,
        members: members.toSorted((a, b) => a.playerId.localeCompare(b.playerId)),
      }
    })
    .sort(compareNewestFirst)
}

function compareNewestFirst(first: GroupGame, second: GroupGame): number {
  return second.gameStartAt.localeCompare(first.gameStartAt)
}

/** Participations of one friend, newest first. */
export function getPlayerParticipations(
  participations: readonly FriendParticipation[],
  playerId: string,
): FriendParticipation[] {
  return participations
    .filter((row) => row.playerId === playerId)
    .sort((first, second) => second.gameStartAt.localeCompare(first.gameStartAt))
}

/** "14/5/21" */
export function formatKdaLine({
  kills,
  deaths,
  assists,
}: {
  kills: number
  deaths: number
  assists: number
}): string {
  return `${kills}/${deaths}/${assists}`
}

/** KDA ratio of a single game, max(deaths, 1) like the aggregated KDA. */
export function getGameKda({
  kills,
  deaths,
  assists,
}: {
  kills: number
  deaths: number
  assists: number
}): number {
  return (kills + assists) / Math.max(deaths, 1)
}
