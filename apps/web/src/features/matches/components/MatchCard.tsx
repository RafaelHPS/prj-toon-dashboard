import { getQueueLabel } from '@toon/shared'

import { ButtonLink } from '@/components/ui/ButtonLink'
import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { ResultBadge } from '@/components/ui/ResultBadge'
import { getMatchPath } from '@/constants/routes.constants'
import {
  formatKdaLine,
  getFriendParticipants,
  getGroupResult,
} from '@/features/matches/utils/match-insights.util'
import { cx } from '@/utils/class-names.util'
import { formatDuration, formatRelativeTime } from '@/utils/format.util'

import styles from './MatchCard.module.css'

import type { Match } from '@/features/matches/types'
import type { Player } from '@/features/players/types'

interface MatchCardProps {
  match: Match
  playersById: ReadonlyMap<string, Player>
}

/** Recent group match: result, queue, when, and each friend's champion + KDA. */
export function MatchCard({ match, playersById }: MatchCardProps): React.JSX.Element {
  const friends = getFriendParticipants(match)
  const when = formatRelativeTime(match.gameStartAt)

  return (
    <article className={cx('card', styles.card)}>
      <div className={styles.meta}>
        <ResultBadge isWin={getGroupResult(match)} isRemake={match.isRemake} />
        <h3 className={styles.queue}>{getQueueLabel(match.queueId)}</h3>
        <span
          className={cx('subtle num', styles.caption)}
        >{`${when} · ${formatDuration(match.durationSeconds)}`}</span>
      </div>
      <ul className={styles.friends} aria-label="Amigos na partida">
        {friends.map((participant) => (
          <li key={participant.puuid} className={styles.friend}>
            <ChampionIcon championName={participant.championName} size={40} />
            <div>
              <div className={styles.friendName}>
                {participant.playerId
                  ? (playersById.get(participant.playerId)?.gameName ?? participant.riotIdGameName)
                  : participant.riotIdGameName}
              </div>
              <div className={cx('subtle num', styles.caption)}>
                {participant.championName} ·{' '}
                <span className={styles.kda}>{formatKdaLine(participant)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <ButtonLink
        to={getMatchPath(match.riotMatchId)}
        className={styles.action}
        aria-label={`Ver partida de ${when}`}
      >
        Ver partida
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </ButtonLink>
    </article>
  )
}
