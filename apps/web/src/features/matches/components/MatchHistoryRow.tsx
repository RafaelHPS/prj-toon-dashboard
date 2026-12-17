import { ButtonLink } from '@/components/ui/ButtonLink'
import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { ItemIcons } from '@/components/ui/ItemIcons'
import { ProfileAvatar } from '@/components/ui/ProfileAvatar'
import { ResultBadge } from '@/components/ui/ResultBadge'
import { getPositionLabel } from '@/constants/positions.constants'
import { getMatchPath } from '@/constants/routes.constants'
import { formatKdaLine, getFriendParticipants } from '@/features/matches/utils/match-insights.util'
import { cx } from '@/utils/class-names.util'
import { formatDecimal, formatDuration, formatKda, formatRelativeTime } from '@/utils/format.util'

import styles from './MatchHistoryRow.module.css'

import type { Match } from '@/features/matches/types'
import type { Player } from '@/features/players/types'

interface MatchHistoryRowProps {
  match: Match
  queueLabel: string
  player: Player
  playersById: ReadonlyMap<string, Player>
}

export function MatchHistoryRow({
  match,
  queueLabel,
  player,
  playersById,
}: MatchHistoryRowProps): React.JSX.Element | null {
  const self = match.participants.find((participant) => participant.playerId === player.id)
  if (!self) return null

  const teammates = getFriendParticipants(match).filter(
    (participant) => participant.playerId !== player.id && participant.teamId === self.teamId,
  )
  const minutes = match.durationSeconds / 60
  const when = formatRelativeTime(match.gameStartAt)

  return (
    <li className={styles.row}>
      <div className={styles.meta}>
        <ResultBadge isWin={self.isWin} isRemake={match.isRemake} />
        <span className={styles.queue}>{queueLabel}</span>
        <span
          className={cx('subtle num', styles.caption)}
        >{`${when} · ${formatDuration(match.durationSeconds)}`}</span>
      </div>
      <div className={styles.champion}>
        <ChampionIcon championName={self.championName} size={48} />
        <div>
          <div className={styles.strong}>{self.championName}</div>
          <div className={cx('subtle', styles.caption)}>{getPositionLabel(self.teamPosition)}</div>
        </div>
      </div>
      <div className={cx('num', styles.stat)}>
        <div className={styles.kda}>{formatKdaLine(self)}</div>
        <div
          className={cx('subtle', styles.caption)}
        >{`KDA ${formatKda((self.kills + self.assists) / Math.max(self.deaths, 1))}`}</div>
      </div>
      <div className={cx('num', styles.stat)}>
        <div className={styles.strong}>{`${self.creepScore} CS`}</div>
        <div
          className={cx('subtle', styles.caption)}
        >{`${formatDecimal(minutes === 0 ? 0 : self.creepScore / minutes)}/min`}</div>
      </div>
      <ItemIcons itemIds={self.itemIds} />
      <div className={styles.friends}>
        {teammates.length > 0 && <span className={cx('subtle', styles.caption)}>com</span>}
        {teammates.map((teammate) => {
          const friend = teammate.playerId ? playersById.get(teammate.playerId) : undefined
          const name = friend?.gameName ?? teammate.riotIdGameName ?? '?'
          return (
            <span key={teammate.puuid} title={name}>
              <ProfileAvatar
                gameName={name}
                profileIconId={friend?.profileIconId ?? null}
                size={28}
              />
              <span className="sr-only">{name}</span>
            </span>
          )
        })}
      </div>
      <ButtonLink
        to={getMatchPath(match.riotMatchId)}
        className={styles.action}
        aria-label={`Ver detalhes da partida de ${when}`}
      >
        Detalhes
      </ButtonLink>
    </li>
  )
}
