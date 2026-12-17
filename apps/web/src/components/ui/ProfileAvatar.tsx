import { useDataDragon } from '@/hooks/useDataDragon'
import { getProfileIconUrl } from '@/services/data-dragon.service'
import { getTierColor } from '@/utils/rank.util'

import styles from './ProfileAvatar.module.css'

interface ProfileAvatarProps {
  gameName: string
  profileIconId: number | null
  tier?: string | undefined
  size?: number
  shape?: 'circle' | 'rounded'
}

/** Summoner profile icon framed by the tier color; initials when the icon is unknown. */
export function ProfileAvatar({
  gameName,
  profileIconId,
  tier,
  size = 36,
  shape = 'circle',
}: ProfileAvatarProps): React.JSX.Element {
  const { version } = useDataDragon()
  const borderRadius = shape === 'circle' ? 'var(--radius-pill)' : 'var(--radius-xl)'
  const frameStyle = { width: size, height: size, borderRadius, borderColor: getTierColor(tier) }

  return (
    <span className={styles.avatar} style={frameStyle} aria-hidden="true">
      {version && profileIconId !== null ? (
        <img
          src={getProfileIconUrl(version, profileIconId)}
          alt=""
          width={size}
          height={size}
          loading="lazy"
        />
      ) : (
        <span className={styles.initials} style={{ fontSize: Math.round(size * 0.36) }}>
          {gameName.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  )
}
