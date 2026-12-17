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
  friendCount: number
  participants: MatchParticipant[]
}

const TEAM_STYLES: Record<number, { name: string; accentColor: string; barColor: string }> = {
  100: { name: 'Time Azul', accentColor: 'var(--color-win-text)', barColor: 'var(--color-blue)' },
  200: {
    name: 'Time Vermelho',
    accentColor: 'var(--color-loss-text)',
    barColor: 'var(--color-loss)',
  },
}

/** Splits the ten participants into teams with their totals (Arena sub-teams work too). */
export function summarizeTeams(match: Match): TeamSummary[] {
  const teamIds = [...new Set(match.participants.map((participant) => participant.teamId))].sort(
    (a, b) => a - b,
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
      friendCount: participants.filter((participant) => participant.playerId !== null).length,
      participants,
    }
  })
}

function sumBy<T>(items: readonly T[], getValue: (item: T) => number): number {
  return items.reduce((total, item) => total + getValue(item), 0)
}
