import { useMemo } from 'react'
import { Link } from 'react-router'

import { StatsFilters } from '@/components/shared/StatsFilters'
import { FormStreak } from '@/components/ui/FormStreak'
import { ProfileAvatar } from '@/components/ui/ProfileAvatar'
import { QueryState } from '@/components/ui/QueryState'
import { MIN_RANKED_GAMES, getPeriodStart } from '@/constants/period.constants'
import { QUEUE_FILTER_LABELS } from '@/constants/queue-filter.constants'
import { getPlayerPath, withStatsFilters } from '@/constants/routes.constants'
import { useFriendParticipations } from '@/features/matches/hooks/useMatches'
import { usePlayers } from '@/features/players/hooks/usePlayers'
import { LeaderboardSort, buildLeaderboard } from '@/features/players/utils/leaderboard.util'
import { usePeriod } from '@/hooks/usePeriod'
import { useQueueFilter } from '@/hooks/useQueueFilter'
import { cx } from '@/utils/class-names.util'
import { formatDecimal, formatPercent } from '@/utils/format.util'

import styles from './PlayersPage.module.css'

/** Every friend of the group, alphabetically, linking to the profile. */
export default function PlayersPage(): React.JSX.Element {
  const [period, setPeriod] = usePeriod()
  const [queue, setQueue] = useQueueFilter()
  const players = usePlayers()
  const participations = useFriendParticipations(getPeriodStart(period), queue)

  const entries = useMemo(
    () =>
      buildLeaderboard({
        players: players.data ?? [],
        participations: participations.data ?? [],
        sortBy: LeaderboardSort.WINS,
        minGames: MIN_RANKED_GAMES[period],
      }).sort((first, second) => first.player.gameName.localeCompare(second.player.gameName)),
    [players.data, participations.data, period],
  )

  return (
    <>
      <section aria-labelledby="h-players" className="page-hero">
        <div>
          <p className="label">{`Toon Squad · ${QUEUE_FILTER_LABELS[queue]}`}</p>
          <h1 id="h-players" className="page-title display">
            Jogadores
          </h1>
          <p className="page-subtitle">{`${entries.length} invocadores do grupo`}</p>
        </div>
        <StatsFilters
          period={period}
          onPeriodChange={setPeriod}
          queue={queue}
          onQueueChange={setQueue}
        />
      </section>
      <QueryState
        isLoading={players.isLoading || participations.isLoading}
        error={players.error ?? participations.error}
        isEmpty={entries.length === 0}
        emptyMessage="Nenhum jogador cadastrado ainda."
      >
        <ul className={styles.grid}>
          {entries.map(({ player, stats, recentForm }) => (
            <li key={player.id} className={cx('card', styles.card)}>
              <div className="cell">
                <ProfileAvatar
                  gameName={player.gameName}
                  profileIconId={player.profileIconId}
                  size={48}
                />
                <div>
                  <Link
                    className="player-link"
                    to={withStatsFilters(getPlayerPath(player), period, queue)}
                  >
                    {player.gameName}
                    <span className="subtle">#{player.tagLine}</span>
                  </Link>
                  {player.summonerLevel !== null && (
                    <div className="subtle caption">{`Nível ${player.summonerLevel}`}</div>
                  )}
                </div>
              </div>
              <dl className={styles.stats}>
                <div>
                  <dt className="label">Partidas</dt>
                  <dd className="num strong">{stats.games}</dd>
                </div>
                <div>
                  <dt className="label">Vitórias</dt>
                  <dd className="num strong">{formatPercent(stats.winRate)}</dd>
                </div>
                <div>
                  <dt className="label">KDA</dt>
                  <dd className="num strong">{formatDecimal(stats.kda)}</dd>
                </div>
              </dl>
              <FormStreak results={recentForm} />
            </li>
          ))}
        </ul>
      </QueryState>
    </>
  )
}
