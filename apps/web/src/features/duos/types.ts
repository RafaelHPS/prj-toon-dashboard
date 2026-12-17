export interface DuoStatsRow {
  playerId: string
  partnerId: string
  queueId: number
  games: number
  wins: number
  lastPlayedAt: string | null
}

export interface DuoSummary {
  playerId: string
  partnerId: string
  games: number
  wins: number
  winRate: number
  lastPlayedAt: string | null
}
