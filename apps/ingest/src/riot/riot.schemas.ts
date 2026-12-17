import { z } from 'zod'

// Only the fields the dashboard uses are declared; z.object strips everything else, so Riot
// adding fields never breaks ingestion, while removing/renaming one fails loudly.

export const accountSchema = z.object({
  puuid: z.string().min(1),
  gameName: z.string().optional(),
  tagLine: z.string().optional(),
})
export type RiotAccount = z.infer<typeof accountSchema>

export const summonerSchema = z.object({
  profileIconId: z.number().int(),
  summonerLevel: z.number().int(),
})
export type RiotSummoner = z.infer<typeof summonerSchema>

export const matchIdsSchema = z.array(z.string().min(1))

export const participantSchema = z.object({
  puuid: z.string().min(1),
  riotIdGameName: z.string().optional(),
  riotIdTagline: z.string().optional(),
  championId: z.number().int(),
  championName: z.string(),
  champLevel: z.number().int(),
  teamId: z.number().int(),
  teamPosition: z.string().optional(),
  win: z.boolean(),
  kills: z.number().int(),
  deaths: z.number().int(),
  assists: z.number().int(),
  totalMinionsKilled: z.number().int(),
  neutralMinionsKilled: z.number().int(),
  goldEarned: z.number().int(),
  totalDamageDealtToChampions: z.number().int(),
  visionScore: z.number().int(),
  item0: z.number().int(),
  item1: z.number().int(),
  item2: z.number().int(),
  item3: z.number().int(),
  item4: z.number().int(),
  item5: z.number().int(),
  item6: z.number().int(),
  summoner1Id: z.number().int(),
  summoner2Id: z.number().int(),
  pentaKills: z.number().int().nonnegative().default(0),
  // Augment slots follow the Arena naming in match-v5 (0 = empty slot). Not yet confirmed
  // against a real ARAM: Mayhem payload, so every slot is optional.
  playerAugment1: z.number().int().optional(),
  playerAugment2: z.number().int().optional(),
  playerAugment3: z.number().int().optional(),
  playerAugment4: z.number().int().optional(),
  playerAugment5: z.number().int().optional(),
  playerAugment6: z.number().int().optional(),
  gameEndedInEarlySurrender: z.boolean().optional(),
})
export type RiotParticipant = z.infer<typeof participantSchema>

export const teamSchema = z.object({
  teamId: z.number().int(),
  win: z.boolean(),
  objectives: z
    .object({ tower: z.object({ kills: z.number().int().nonnegative() }).optional() })
    .optional(),
})
export type RiotTeam = z.infer<typeof teamSchema>

export const matchSchema = z.object({
  metadata: z.object({ matchId: z.string().min(1) }),
  info: z.object({
    platformId: z.string(),
    queueId: z.number().int(),
    gameMode: z.string(),
    gameVersion: z.string(),
    gameStartTimestamp: z.number().int(),
    gameDuration: z.number().int(),
    participants: z.array(participantSchema).min(1),
    teams: z.array(teamSchema).default([]),
  }),
})
export type RiotMatch = z.infer<typeof matchSchema>
