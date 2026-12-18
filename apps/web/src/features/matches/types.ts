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
  isWin: boolean
  kills: number
  deaths: number
  assists: number
  creepScore: number
  goldEarned: number
  damageToChampions: number
  pentakills: number
  itemIds: number[]
  augmentIds: number[]
}

export interface MatchTeam {
  teamId: number
  isWin: boolean
  towerKills: number
}

/** A match with all ten participants (match page). */
export interface Match {
  id: string
  riotMatchId: string
  queueId: number
  gameVersion: string
  gameStartAt: string
  durationSeconds: number
  isRemake: boolean
  participants: MatchParticipant[]
  teams: MatchTeam[]
}

/** One tracked friend in one tracked match (row of the `friend_participations` view). */
export interface FriendParticipation {
  matchId: string
  riotMatchId: string
  queueId: number
  gameStartAt: string
  durationSeconds: number
  playerId: string
  championId: number
  championName: string
  teamId: number
  isWin: boolean
  kills: number
  deaths: number
  assists: number
  creepScore: number
  goldEarned: number
  damageToChampions: number
  pentakills: number
  itemIds: number[]
  augmentIds: number[]
  /** Other tracked friends on the same team, sorted. */
  teammatePlayerIds: string[]
}

/** The friends who played one match on the same team: the unit of every group statistic. */
export interface GroupGame {
  matchId: string
  riotMatchId: string
  teamId: number
  gameStartAt: string
  durationSeconds: number
  isWin: boolean
  /** Sorted by player id. */
  members: FriendParticipation[]
}
