import { ProfileAvatar } from '@/components/ui/ProfileAvatar'
import { cx } from '@/utils/class-names.util'
import { formatRelativeTime } from '@/utils/format.util'

import styles from './PlayerHeader.module.css'

import type { Player } from '@/features/players/types'

interface PlayerHeaderProps {
  player: Player
  tier: string | undefined
  lastPlayedAt: string | null
  mainChampionName: string | undefined
}

export function PlayerHeader({
  player,
  tier,
  lastPlayedAt,
  mainChampionName,
}: PlayerHeaderProps): React.JSX.Element {
  const details = [
    player.summonerLevel !== null ? `Nível ${player.summonerLevel}` : null,
    lastPlayedAt ? `última partida ${formatRelativeTime(lastPlayedAt)}` : null,
    mainChampionName ? `principal: ${mainChampionName}` : null,
  ].filter(Boolean)

  return (
    <section aria-labelledby="h-player" className={styles.header}>
      <div className={styles.avatar}>
        <ProfileAvatar
          gameName={player.gameName}
          profileIconId={player.profileIconId}
          tier={tier}
          size={80}
          shape="rounded"
        />
        {player.summonerLevel !== null && (
          <span className={cx('num', styles.level)}>{player.summonerLevel}</span>
        )}
      </div>
      <div className={styles.text}>
        <h1 id="h-player" className={cx('display', styles.title)}>
          {player.gameName}
          <span className="subtle">#{player.tagLine}</span>
        </h1>
        <p className="muted">{details.join(' · ')}</p>
      </div>
    </section>
  )
}
