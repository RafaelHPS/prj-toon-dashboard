import { useMemo } from 'react'

import { MIN_RANKED_GAMES, getDaysAgoStart, getPeriodStart } from '@/constants/period.constants'
import {
  FORMATION_SIZES,
  buildFormations,
  getBestFormation,
} from '@/features/formations/utils/formations.util'
import { useFriendParticipations } from '@/features/matches/hooks/useMatches'
import { toGroupGames } from '@/features/matches/utils/group-games.util'
import { usePlayers } from '@/features/players/hooks/usePlayers'
import { summarizeGroup } from '@/features/players/utils/group-summary.util'
import { getHighlights } from '@/features/players/utils/highlights.util'
import { buildLeaderboard } from '@/features/players/utils/leaderboard.util'

import type { StatsPeriod } from '@/constants/period.constants'
import type { QueueFilter } from '@/constants/queue-filter.constants'
import type { Formation, FormationSize } from '@/features/formations/types'
import type { GroupGame } from '@/features/matches/types'
import type { Player } from '@/features/players/types'
import type { GroupSummary } from '@/features/players/utils/group-summary.util'
import type { WeeklyHighlights } from '@/features/players/utils/highlights.util'
import type { LeaderboardEntry, LeaderboardSort } from '@/features/players/utils/leaderboard.util'

const HOME_MATCH_CARDS = 5
const HIGHLIGHT_DAYS = 7

export interface GroupDashboard {
  isLoading: boolean
  error: Error | null
  players: Player[]
  playersById: ReadonlyMap<string, Player>
  minRankedGames: number
  leaderboard: LeaderboardEntry[]
  summary: GroupSummary
  bestFormations: { size: FormationSize; formation: Formation | undefined }[]
  recentGroupGames: GroupGame[]
  highlights: WeeklyHighlights
}

/** Everything the home page shows for a period and queue, derived from the participations. */
export function useGroupDashboard(
  period: StatsPeriod,
  queue: QueueFilter,
  sortBy: LeaderboardSort,
): GroupDashboard {
  const players = usePlayers()
  const participations = useFriendParticipations(getPeriodStart(period), queue)
  const lastWeek = useFriendParticipations(getDaysAgoStart(HIGHLIGHT_DAYS), queue)

  const queries = [players, participations, lastWeek]
  const isLoading = queries.some((query) => query.isLoading)
  const error = queries.find((query) => query.error)?.error ?? null
  const minRankedGames = MIN_RANKED_GAMES[period]

  const derived = useMemo(() => {
    const playerList = players.data ?? []
    const rows = participations.data ?? []
    const groupGames = toGroupGames(rows)
    const formations = buildFormations(groupGames)
    return {
      players: playerList,
      playersById: new Map(playerList.map((player) => [player.id, player])),
      leaderboard: buildLeaderboard({
        players: playerList,
        participations: rows,
        sortBy,
        minGames: minRankedGames,
      }),
      summary: summarizeGroup(groupGames),
      bestFormations: FORMATION_SIZES.map((size) => ({
        size,
        formation: getBestFormation(formations, size),
      })),
      recentGroupGames: groupGames
        .filter((game) => game.members.length >= 2)
        .slice(0, HOME_MATCH_CARDS),
      highlights: getHighlights(lastWeek.data ?? []),
    }
  }, [players.data, participations.data, lastWeek.data, sortBy, minRankedGames])

  return { isLoading, error, minRankedGames, ...derived }
}
