import { QueueGroup } from '@toon/shared'
import { describe, expect, it } from 'vitest'

import { buildLeaderboard } from '@/features/players/utils/leaderboard.util'

import type { ChampionStatsRow } from '@/features/champions/types'
import type { Player, PlayerQueueStats, PlayerRank } from '@/features/players/types'

const buildPlayer = (id: string): Player => ({
  id,
  gameName: id,
  tagLine: 'BR1',
  profileIconId: null,
  summonerLevel: null,
})

const buildQueueStats = (playerId: string, queueId: number, wins: number): PlayerQueueStats => ({
  playerId,
  queueId,
  games: 10,
  wins,
  kills: 50,
  deaths: 25,
  assists: 50,
  creepScore: 1_500,
  durationSeconds: 15_000,
  goldEarned: 100_000,
  damageToChampions: 200_000,
  visionScore: 200,
  lastPlayedAt: null,
})

const buildRank = (playerId: string, tier: string): PlayerRank => ({
  playerId,
  queueType: 'RANKED_SOLO_5x5',
  tier,
  rank: 'II',
  leaguePoints: 50,
  wins: 10,
  losses: 10,
  capturedAt: '2026-11-29T00:00:00.000Z',
})

const championRow = (playerId: string, championName: string, games: number): ChampionStatsRow => ({
  playerId,
  queueId: 420,
  championId: 1,
  championName,
  games,
  wins: 1,
  kills: 1,
  deaths: 1,
  assists: 1,
  creepScore: 1,
  durationSeconds: 1,
})

describe('buildLeaderboard', () => {
  const players = [buildPlayer('unranked'), buildPlayer('silver'), buildPlayer('gold')]
  const ranks = [buildRank('silver', 'SILVER'), buildRank('gold', 'GOLD')]
  const queueStats = [
    buildQueueStats('gold', 420, 7),
    buildQueueStats('gold', 450, 1),
    buildQueueStats('silver', 420, 5),
    buildQueueStats('unranked', 450, 9),
  ]

  it('sorts by solo rank with unranked players last', () => {
    const leaderboard = buildLeaderboard({
      players,
      ranks,
      queueStats,
      championStats: [],
      queueGroup: QueueGroup.ALL,
    })
    expect(leaderboard.map((entry) => entry.player.id)).toEqual(['gold', 'silver', 'unranked'])
  })

  it('aggregates only the queues of the selected group', () => {
    const leaderboard = buildLeaderboard({
      players,
      ranks,
      queueStats,
      championStats: [],
      queueGroup: QueueGroup.RANKED_SOLO,
    })
    const gold = leaderboard.find((entry) => entry.player.id === 'gold')
    expect(gold?.stats.games).toBe(10)
    expect(gold?.stats.winRate).toBe(0.7)
  })

  it('picks the most played champion as main', () => {
    const leaderboard = buildLeaderboard({
      players,
      ranks,
      queueStats,
      championStats: [championRow('gold', 'Ahri', 3), championRow('gold', 'Zed', 8)],
      queueGroup: QueueGroup.ALL,
    })
    expect(leaderboard[0]?.mainChampionName).toBe('Zed')
  })
})
