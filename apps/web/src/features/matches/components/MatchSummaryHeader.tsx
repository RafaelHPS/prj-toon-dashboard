import { getQueueLabel, isAramQueue } from '@toon/shared'

import { ResultBadge } from '@/components/ui/ResultBadge'
import {
  getAugmentsPerPlayer,
  getGroupResult,
  getPatch,
} from '@/features/matches/utils/team-summary.util'
import { cx } from '@/utils/class-names.util'
import { formatCompactNumber, formatDateTime, formatDuration } from '@/utils/format.util'

import styles from './MatchSummaryHeader.module.css'

import type { Match } from '@/features/matches/types'
import type { TeamSummary } from '@/features/matches/utils/team-summary.util'

interface MatchSummaryHeaderProps {
  match: Match
  teams: readonly TeamSummary[]
}

/** ARAM queues are played on the Howling Abyss, ranked on Summoner's Rift. */
function getMapName(queueId: number): string {
  return isAramQueue(queueId) ? 'Abismo Uivante' : 'Summoner’s Rift'
}

const GROUP_RESULT_TEXT = {
  WIN: 'Vitória do grupo',
  LOSS: 'Derrota do grupo',
  SPLIT: 'Grupo dividido',
} as const

export function MatchSummaryHeader({ match, teams }: MatchSummaryHeaderProps): React.JSX.Element {
  const groupResult = getGroupResult(match)
  const friendCount = teams.reduce((total, team) => total + team.friendCount, 0)
  const [blueTeam, redTeam] = teams
  const augmentsPerPlayer = getAugmentsPerPlayer(match)

  return (
    <section aria-labelledby="h-match" className={cx('card', styles.card)}>
      <div className={styles.title}>
        {groupResult === 'SPLIT' ? (
          <span className={styles.split}>{GROUP_RESULT_TEXT.SPLIT}</span>
        ) : (
          <ResultBadge
            isWin={groupResult === 'WIN'}
            isRemake={match.isRemake}
            text={GROUP_RESULT_TEXT[groupResult]}
          />
        )}
        <h1 id="h-match" className={cx('display', styles.heading)}>
          {getQueueLabel(match.queueId)}
        </h1>
        <p className="muted num">
          {`${formatDateTime(match.gameStartAt)} · duração ${formatDuration(match.durationSeconds)} · ${getMapName(match.queueId)} · patch ${getPatch(match.gameVersion)} · ${friendCount} ${friendCount === 1 ? 'amigo' : 'amigos'} na partida`}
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
                {`${formatCompactNumber(blueTeam.goldEarned)} × ${formatCompactNumber(redTeam.goldEarned)}`}
              </dd>
            </div>
            <div className={styles.tile}>
              <dt className="label">Torres</dt>
              <dd className={cx('num', styles.tileValue)}>
                {`${blueTeam.towerKills} × ${redTeam.towerKills}`}
              </dd>
            </div>
            {augmentsPerPlayer > 0 && (
              <div className={styles.tile}>
                <dt className="label">Aumentos</dt>
                <dd className={cx('num', styles.tileValue)}>
                  {augmentsPerPlayer} <span className="muted">por jogador</span>
                </dd>
              </div>
            )}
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
