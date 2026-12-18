import { ProfileAvatar } from '@/components/ui/ProfileAvatar'
import { cx } from '@/utils/class-names.util'
import { formatRelativeTime } from '@/utils/format.util'

import styles from './PlayerHeader.module.css'

import type { Player } from '@/features/players/types'

interface PlayerHeaderProps {
  player: Player
  /** 1-based position in the group ranking, undefined when below the minimum of games. */
  rankPosition: number | undefined
  lastPlayedAt: string | undefined
}

export function PlayerHeader({
  player,
  rankPosition,
  lastPlayedAt,
}: PlayerHeaderProps): React.JSX.Element {
  const details = [
    player.summonerLevel !== null ? `Nível ${player.summonerLevel}` : null,
    rankPosition !== undefined ? `${rankPosition}º no ranking do grupo` : 'fora do ranking',
    lastPlayedAt ? `última partida ${formatRelativeTime(lastPlayedAt)}` : 'sem partidas no período',
  ].filter(Boolean)

  return (
    <div className={styles.header}>
      <div className={styles.avatar}>
        <ProfileAvatar
          gameName={player.gameName}
          profileIconId={player.profileIconId}
          size={80}
          shape="rounded"
          isHighlighted
        />
        {player.summonerLevel !== null && (
          <span className={cx('num', styles.level)} aria-hidden="true">
            {player.summonerLevel}
          </span>
        )}
      </div>
      <div className={styles.text}>
        <h1 id="h-player" className={cx('display', styles.title)}>
          {player.gameName}
          <span className="subtle">#{player.tagLine}</span>
        </h1>
        <p className="muted">{details.join(' · ')}</p>
      </div>
    </div>
  )
}
