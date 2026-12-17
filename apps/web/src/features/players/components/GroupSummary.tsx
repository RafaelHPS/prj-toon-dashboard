import { Link } from 'react-router'

import { StatTile } from '@/components/ui/StatTile'
import { WinRateBar } from '@/components/ui/WinRateBar'
import { getPlayerPath } from '@/constants/routes.constants'
import { formatKda, formatPercent } from '@/utils/format.util'

import styles from './GroupSummary.module.css'

import type { TogetherStats } from '@/features/matches/utils/match-insights.util'
import type { LeaderboardEntry } from '@/features/players/utils/leaderboard.util'
import type { StatSummary } from '@/types/stats.types'

interface GroupSummaryProps {
  groupStats: StatSummary
  together: TogetherStats
  leaderboard: readonly LeaderboardEntry[]
}

const MIN_GAMES_FOR_KDA_HIGHLIGHT = 5

/** Four headline cards: group win rate, games together, best KDA and most active friend. */
export function GroupSummary({
  groupStats,
  together,
  leaderboard,
}: GroupSummaryProps): React.JSX.Element {
  const eligible = leaderboard.filter((entry) => entry.stats.games >= MIN_GAMES_FOR_KDA_HIGHLIGHT)
  const bestKda = [...eligible].sort((first, second) => second.stats.kda - first.stats.kda)[0]
  const mostActive = [...leaderboard].sort(
    (first, second) => second.stats.games - first.stats.games,
  )[0]
  const togetherWinRate = together.games === 0 ? 0 : together.wins / together.games

  return (
    <section aria-label="Resumo do grupo" className={styles.grid}>
      <StatTile
        label="Taxa de vitória do grupo"
        value={formatPercent(groupStats.winRate)}
        valueColor="var(--color-gold)"
        hint={
          <>
            <WinRateBar winRate={groupStats.winRate} width={200} />
            <span
              className={styles.block}
            >{`${groupStats.wins} vitórias · ${groupStats.losses} derrotas · ${groupStats.games} jogos`}</span>
          </>
        }
      />
      <StatTile
        label="Jogando juntos"
        value={together.games}
        hint={
          <>
            partidas com 2+ amigos ·{' '}
            <span
              className={styles.winText}
            >{`${formatPercent(togetherWinRate)} de vitórias`}</span>
          </>
        }
      />
      <StatTile
        label="Melhor KDA"
        value={bestKda ? formatKda(bestKda.stats.kda) : '—'}
        hint={
          bestKda ? (
            <PlayerHint
              entry={bestKda}
              suffix={
                bestKda.mainChampionName ? `principal: ${bestKda.mainChampionName}` : undefined
              }
            />
          ) : (
            `mínimo de ${MIN_GAMES_FOR_KDA_HIGHLIGHT} jogos`
          )
        }
      />
      <StatTile
        label="Mais partidas"
        value={mostActive?.stats.games ?? 0}
        hint={
          mostActive ? (
            <PlayerHint
              entry={mostActive}
              suffix={`${formatPercent(mostActive.stats.winRate)} de vitórias`}
            />
          ) : undefined
        }
      />
    </section>
  )
}

function PlayerHint({
  entry,
  suffix,
}: {
  entry: LeaderboardEntry
  suffix: string | undefined
}): React.JSX.Element {
  return (
    <>
      <Link className="player-link" to={getPlayerPath(entry.player)}>
        {`${entry.player.gameName}#${entry.player.tagLine}`}
      </Link>
      {suffix && ` · ${suffix}`}
    </>
  )
}
