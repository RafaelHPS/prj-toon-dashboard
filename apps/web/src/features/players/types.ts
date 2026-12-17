import type { StatTotals } from '@/types/stats.types'

export interface Player {
  id: string
  gameName: string
  tagLine: string
  profileIconId: number | null
  summonerLevel: number | null
}

export interface PlayerQueueStats extends StatTotals {
  playerId: string
  queueId: number
  goldEarned: number
  damageToChampions: number
  visionScore: number
  lastPlayedAt: string | null
}

export type RankedQueueType = 'RANKED_SOLO_5x5' | 'RANKED_FLEX_SR'

export interface PlayerRank {
  playerId: string
  queueType: RankedQueueType
  tier: string
  rank: string
  leaguePoints: number
  wins: number
  losses: number
  capturedAt: string
}

export interface RankHistoryPoint {
  queueType: RankedQueueType
  tier: string
  rank: string
  leaguePoints: number
  capturedAt: string
}
