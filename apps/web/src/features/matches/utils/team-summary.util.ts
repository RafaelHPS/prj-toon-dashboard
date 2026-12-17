import type { Match, MatchParticipant } from '@/features/matches/types'

export interface TeamSummary {
  teamId: number
  name: string
  accentColor: string
  barColor: string
  isWin: boolean
  kills: number
  deaths: number
  assists: number
  goldEarned: number
  towerKills: number
  friendCount: number
  participants: MatchParticipant[]
}

/** Result of the group in a match; friends can end up on opposite teams. */
export type GroupResult = 'WIN' | 'LOSS' | 'SPLIT'

const TEAM_STYLES: Record<number, { name: string; accentColor: string; barColor: string }> = {
  100: { name: 'Time Azul', accentColor: 'var(--color-win-text)', barColor: 'var(--color-blue)' },
  200: {
    name: 'Time Vermelho',
    accentColor: 'var(--color-loss-text)',
    barColor: 'var(--color-loss)',
  },
}

function sumBy<T>(items: readonly T[], getValue: (item: T) => number): number {
  return items.reduce((total, item) => total + getValue(item), 0)
}

/** Splits the ten participants into teams with their totals and objectives. */
export function summarizeTeams(match: Match): TeamSummary[] {
  const teamIds = [...new Set(match.participants.map((participant) => participant.teamId))].sort(
    (first, second) => first - second,
  )
  return teamIds.map((teamId) => {
    const participants = match.participants.filter((participant) => participant.teamId === teamId)
    const style = TEAM_STYLES[teamId] ?? {
      name: `Time ${teamId}`,
      accentColor: 'var(--color-text)',
      barColor: 'var(--color-gold)',
    }
    return {
      teamId,
      ...style,
      isWin: participants[0]?.isWin ?? false,
      kills: sumBy(participants, (participant) => participant.kills),
      deaths: sumBy(participants, (participant) => participant.deaths),
      assists: sumBy(participants, (participant) => participant.assists),
      goldEarned: sumBy(participants, (participant) => participant.goldEarned),
      towerKills: match.teams.find((team) => team.teamId === teamId)?.towerKills ?? 0,
      friendCount: participants.filter((participant) => participant.playerId !== null).length,
      participants,
    }
  })
}

export function getGroupResult(match: Match): GroupResult {
  const results = new Set(
    match.participants
      .filter((participant) => participant.playerId !== null)
      .map((participant) => participant.isWin),
  )
  if (results.size !== 1) return 'SPLIT'
  return results.has(true) ? 'WIN' : 'LOSS'
}

/** "16.23.712.1234" → "16.23" */
export function getPatch(gameVersion: string): string {
  return gameVersion.split('.').slice(0, 2).join('.')
}

/** Most augments any participant picked (ARAM: Mayhem gives the same number to everyone). */
export function getAugmentsPerPlayer(match: Match): number {
  return Math.max(0, ...match.participants.map((participant) => participant.augmentIds.length))
}
