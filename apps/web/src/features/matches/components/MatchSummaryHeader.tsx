import { getQueueLabel } from '@toon/shared'

import { ResultBadge } from '@/components/ui/ResultBadge'
import { getFriendParticipants, getGroupResult } from '@/features/matches/utils/match-insights.util'
import { cx } from '@/utils/class-names.util'
import { formatCompactNumber, formatDateTime, formatDuration } from '@/utils/format.util'

import styles from './MatchSummaryHeader.module.css'

import type { Match } from '@/features/matches/types'
import type { TeamSummary } from '@/features/matches/utils/team-summary.util'

interface MatchSummaryHeaderProps {
  match: Match
  teams: readonly TeamSummary[]
}

export function MatchSummaryHeader({ match, teams }: MatchSummaryHeaderProps): React.JSX.Element {
  const isGroupWin = getGroupResult(match)
  const friendCount = getFriendParticipants(match).length
  const [blueTeam, redTeam] = teams

  return (
    <section aria-labelledby="h-match" className={cx('card', styles.card)}>
      <div className={styles.title}>
        <ResultBadge
          isWin={isGroupWin}
          isRemake={match.isRemake}
          text={isGroupWin ? 'Vitória do grupo' : 'Derrota do grupo'}
        />
        <h1 id="h-match" className={cx('display', styles.heading)}>
          {getQueueLabel(match.queueId)}
        </h1>
        <p className="muted num">
          {`${formatDateTime(match.gameStartAt)} · duração ${formatDuration(match.durationSeconds)} · ${friendCount} ${friendCount === 1 ? 'amigo' : 'amigos'} na partida`}
        </p>
      </div>
      {blueTeam && redTeam && (
        <>
          <div
            className={styles.score}
            role="group"
            aria-label={`Abates: ${blueTeam.name} ${blueTeam.kills}, ${redTeam.name} ${redTeam.kills}`}
          >
            <TeamKills team={blueTeam} />
            <span className={cx('subtle display', styles.versus)} aria-hidden="true">
              ×
            </span>
            <TeamKills team={redTeam} />
          </div>
          <dl className={styles.tiles}>
            <div className={styles.tile}>
              <dt className="label">Ouro</dt>
              <dd className={cx('num', styles.tileValue)}>
                {formatCompactNumber(blueTeam.goldEarned)}{' '}
                <span className="subtle">× {formatCompactNumber(redTeam.goldEarned)}</span>
              </dd>
            </div>
            <div className={styles.tile}>
              <dt className="label">Assistências</dt>
              <dd className={cx('num', styles.tileValue)}>
                {blueTeam.assists} <span className="subtle">× {redTeam.assists}</span>
              </dd>
            </div>
          </dl>
        </>
      )}
    </section>
  )
}

function TeamKills({ team }: { team: TeamSummary }): React.JSX.Element {
  return (
    <div className={styles.teamKills} aria-hidden="true">
      <p className="label" style={{ color: team.accentColor }}>
        {team.name}
      </p>
      <p className={cx('display num', styles.kills)}>{team.kills}</p>
    </div>
  )
}
