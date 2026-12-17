export interface MatchParticipant {
  playerId: string | null
  puuid: string
  participantIndex: number
  riotIdGameName: string | null
  riotIdTagLine: string | null
  championId: number
  championName: string
  championLevel: number
  teamId: number
  teamPosition: string
  isWin: boolean
  kills: number
  deaths: number
  assists: number
  creepScore: number
  goldEarned: number
  damageToChampions: number
  visionScore: number
  itemIds: number[]
  summonerSpellIds: number[]
}

export interface Match {
  id: string
  riotMatchId: string
  queueId: number
  gameMode: string
  gameStartAt: string
  durationSeconds: number
  isRemake: boolean
  /** In list queries only the tracked friends are embedded; the detail query embeds all 10. */
  participants: MatchParticipant[]
}
