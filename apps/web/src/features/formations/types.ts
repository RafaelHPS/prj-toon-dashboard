export type FormationSize = 2 | 3 | 4 | 5

export interface Formation {
  /** Sorted player ids. */
  playerIds: string[]
  size: FormationSize
  games: number
  wins: number
  losses: number
  winRate: number
}
