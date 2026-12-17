import type { StatTotals } from '@/types/stats.types'

export interface ChampionStatsRow extends StatTotals {
  playerId: string
  queueId: number
  championId: number
  championName: string
}
