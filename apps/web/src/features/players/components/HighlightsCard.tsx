import { Link } from 'react-router'

import { ButtonLink } from '@/components/ui/ButtonLink'
import { ROUTES, getPlayerPath } from '@/constants/routes.constants'
import { cx } from '@/utils/class-names.util'
import { formatPercent } from '@/utils/format.util'

import styles from './HighlightsCard.module.css'

import type { DuoSummary } from '@/features/duos/types'
import type { KillRecord } from '@/features/matches/utils/match-insights.util'
import type { Player } from '@/features/players/types'
import type { LeaderboardEntry } from '@/features/players/utils/leaderboard.util'
import type { ReactNode } from 'react'

interface HighlightsCardProps {
  leaderboard: readonly LeaderboardEntry[]
  playersById: ReadonlyMap<string, Player>
  maxKills: KillRecord | undefined
  bestDuo: DuoSummary | undefined
}

const MIN_GAMES_FOR_WIN_RATE = 5

export function HighlightsCard({
  leaderboard,
  playersById,
  maxKills,
  bestDuo,
}: HighlightsCardProps): React.JSX.Element {
  const bestWinRate = leaderboard
    .filter((entry) => entry.stats.games >= MIN_GAMES_FOR_WIN_RATE)
    .sort((first, second) => second.stats.winRate - first.stats.winRate)[0]
  const killsPlayer = maxKills ? playersById.get(maxKills.playerId) : undefined
  const duoNames = bestDuo
    ? [bestDuo.playerId, bestDuo.partnerId]
        .map((id) => playersById.get(id)?.gameName ?? '?')
        .join(' + ')
    : undefined

  return (
    <aside aria-labelledby="h-highlights" className={cx('card', styles.card)}>
      <h2 id="h-highlights" className="card-title">
        Destaques
      </h2>
      <dl className={styles.list}>
        <Highlight label="Maior taxa de vitória">
          {bestWinRate ? (
            <>
              <PlayerLink player={bestWinRate.player} /> ·{' '}
              {formatPercent(bestWinRate.stats.winRate)}{' '}
              <span className="subtle">({bestWinRate.stats.games})</span>
            </>
          ) : null}
        </Highlight>
        <Highlight label="Mais abates numa partida">
          {maxKills && killsPlayer ? (
            <>
              <PlayerLink player={killsPlayer} /> · {maxKills.kills}{' '}
              <span className="subtle">({maxKills.championName})</span>
            </>
          ) : null}
        </Highlight>
        <Highlight label="Melhor dupla">
          {bestDuo && duoNames ? `${duoNames} · ${formatPercent(bestDuo.winRate)}` : null}
        </Highlight>
      </dl>
      <ButtonLink to={ROUTES.champions} className={styles.action}>
        Ver campeões e duplas
      </ButtonLink>
    </aside>
  )
}

function Highlight({ label, children }: { label: string; children: ReactNode }): React.JSX.Element {
  return (
    <div className={styles.row}>
      <dt className="muted">{label}</dt>
      <dd className={cx('num', styles.value)}>{children ?? <span className="subtle">—</span>}</dd>
    </div>
  )
}

function PlayerLink({ player }: { player: Player }): React.JSX.Element {
  return (
    <Link className="player-link" to={getPlayerPath(player)}>
      {player.gameName}
    </Link>
  )
}
