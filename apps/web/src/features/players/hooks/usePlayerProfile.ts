import { useMemo } from 'react'

import { MIN_RANKED_GAMES, getDaysAgoStart, getPeriodStart } from '@/constants/period.constants'
import { useAugments } from '@/features/augments/hooks/useAugments'
import { summarizeAugmentRarities } from '@/features/augments/utils/augment-rarity.util'
import { buildChampionStats } from '@/features/champions/utils/champion-stats.util'
import { buildFormations, getPartners } from '@/features/formations/utils/formations.util'
import { useFriendParticipations } from '@/features/matches/hooks/useMatches'
import { getPlayerParticipations, toGroupGames } from '@/features/matches/utils/group-games.util'
import { usePlayerBySlug } from '@/features/players/hooks/usePlayerBySlug'
import { usePlayers } from '@/features/players/hooks/usePlayers'
import { LeaderboardSort, buildLeaderboard } from '@/features/players/utils/leaderboard.util'
import { WEEKLY_CHART_WEEKS, getWeeklyResults } from '@/features/players/utils/weekly-results.util'
import { summarizeParticipations } from '@/utils/stats.util'

import type { StatsPeriod } from '@/constants/period.constants'
import type { QueueFilter } from '@/constants/queue-filter.constants'
import type { Augment } from '@/features/augments/types'
import type { AugmentRaritySummary } from '@/features/augments/utils/augment-rarity.util'
import type { ChampionStats } from '@/features/champions/utils/champion-stats.util'
import type { Partner } from '@/features/formations/utils/formations.util'
import type { FriendParticipation } from '@/features/matches/types'
import type { Player } from '@/features/players/types'
import type { LeaderboardEntry } from '@/features/players/utils/leaderboard.util'
import type { WeeklyResult } from '@/features/players/utils/weekly-results.util'
import type { StatSummary } from '@/types/stats.types'

const DAYS_PER_WEEK = 7

export interface DamageRanking {
  position: number
  leader: LeaderboardEntry | undefined
}

export interface PlayerProfile {
  isLoading: boolean
  error: Error | null
  player: Player | undefined
  playersById: ReadonlyMap<string, Player>
  augmentsById: ReadonlyMap<number, Augment>
  participations: FriendParticipation[]
  stats: StatSummary
  rankPosition: number | undefined
  damageRanking: DamageRanking | undefined
  partners: Partner[]
  champions: ChampionStats[]
  weeklyResults: WeeklyResult[]
  augmentSummary: AugmentRaritySummary
}

/** All data of the profile page for one friend, period and queue. */
export function usePlayerProfile(
  slug: string | undefined,
  period: StatsPeriod,
  queue: QueueFilter,
): PlayerProfile {
  const { player, isLoading: isPlayerLoading, error: playerError } = usePlayerBySlug(slug)
  const players = usePlayers()
  const participations = useFriendParticipations(getPeriodStart(period), queue)
  // The weekly chart always covers the last 8 weeks, whatever the selected period.
  const chartWindow = useFriendParticipations(
    getDaysAgoStart(WEEKLY_CHART_WEEKS * DAYS_PER_WEEK),
    queue,
  )
  const augmentsById = useAugments()

  const queries = [participations, chartWindow]
  const isLoading = isPlayerLoading || queries.some((query) => query.isLoading)
  const error = playerError ?? queries.find((query) => query.error)?.error ?? null

  const derived = useMemo(() => {
    const playerList = players.data ?? []
    const rows = participations.data ?? []
    const playerId = player?.id ?? ''
    const playerRows = getPlayerParticipations(rows, playerId)

    const leaderboard = buildLeaderboard({
      players: playerList,
      participations: rows,
      sortBy: LeaderboardSort.WINS,
      minGames: MIN_RANKED_GAMES[period],
    })
    const rankIndex = leaderboard.findIndex(
      (entry) => entry.player.id === playerId && entry.isRanked,
    )
    const byDamage = leaderboard
      .filter((entry) => entry.stats.games > 0)
      .sort((first, second) => second.stats.damagePerMinute - first.stats.damagePerMinute)
    const damageIndex = byDamage.findIndex((entry) => entry.player.id === playerId)

    return {
      playersById: new Map(playerList.map((entry) => [entry.id, entry])),
      participations: playerRows,
      stats: summarizeParticipations(playerRows),
      rankPosition: rankIndex === -1 ? undefined : rankIndex + 1,
      damageRanking:
        damageIndex === -1
          ? undefined
          : { position: damageIndex + 1, leader: damageIndex === 0 ? byDamage[1] : byDamage[0] },
      partners: getPartners(buildFormations(toGroupGames(rows)), playerId),
      champions: buildChampionStats(playerRows),
      weeklyResults: getWeeklyResults(getPlayerParticipations(chartWindow.data ?? [], playerId)),
      augmentSummary: summarizeAugmentRarities(playerRows, augmentsById),
    }
  }, [players.data, participations.data, chartWindow.data, player, period, augmentsById])

  return { isLoading, error, player, augmentsById, ...derived }
}
