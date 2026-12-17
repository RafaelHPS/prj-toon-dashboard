import { useDataDragon } from '@/hooks/useDataDragon'
import { getProfileIconUrl } from '@/services/data-dragon.service'
import { cx } from '@/utils/class-names.util'

import styles from './ProfileAvatar.module.css'

interface ProfileAvatarProps {
  gameName: string
  profileIconId: number | null
  size?: number
  shape?: 'circle' | 'rounded'
  /** Gold frame (profile header, first place). */
  isHighlighted?: boolean
}

/** Summoner profile icon; initials while the icon is unknown. Decorative: the name is next to it. */
export function ProfileAvatar({
  gameName,
  profileIconId,
  size = 36,
  shape = 'circle',
  isHighlighted = false,
}: ProfileAvatarProps): React.JSX.Element {
  const { version } = useDataDragon()
  const borderRadius = shape === 'circle' ? 'var(--radius-pill)' : 'var(--radius-xl)'

  return (
    <span
      className={cx(styles.avatar, isHighlighted && styles.highlighted)}
      style={{ width: size, height: size, borderRadius }}
      aria-hidden="true"
    >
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
          {getInitials(gameName)}
        </span>
      )}
    </span>
  )
}

/** "ZecaSmurf" → "ZS", "Kaizen" → "KZ" style two-letter initials. */
export function getInitials(gameName: string): string {
  const capitals = gameName.match(/\p{Lu}/gu) ?? []
  if (capitals.length >= 2) return `${capitals[0] ?? ''}${capitals[1] ?? ''}`
  return gameName.slice(0, 2).toUpperCase()
}
