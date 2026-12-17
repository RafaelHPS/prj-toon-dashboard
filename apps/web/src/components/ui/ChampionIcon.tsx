import { useDataDragon } from '@/hooks/useDataDragon'
import { getChampionIconUrl } from '@/services/data-dragon.service'
import { cx } from '@/utils/class-names.util'

import styles from './ChampionIcon.module.css'

interface ChampionIconProps {
  championName: string
  size?: number
  /** Champion level badge (scoreboard). */
  level?: number
}

/**
 * Champion square from Data Dragon. Decorative (`alt=""`) because the champion name is always
 * rendered next to it; while the version loads, the initials keep the layout stable.
 */
export function ChampionIcon({
  championName,
  size = 32,
  level,
}: ChampionIconProps): React.JSX.Element {
  const { version } = useDataDragon()
  const radius = Math.round(size / 4)

  return (
    <span className={styles.wrapper} style={{ width: size, height: size }}>
      {version ? (
        <img
          className={styles.image}
          src={getChampionIconUrl(version, championName)}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          style={{ borderRadius: radius }}
        />
      ) : (
        <span className={styles.placeholder} style={{ borderRadius: radius }} aria-hidden="true">
          {championName.slice(0, 2).toUpperCase()}
        </span>
      )}
      {level !== undefined && (
        <>
          <span className={cx(styles.level, 'num')} aria-hidden="true">
            {level}
          </span>
          <span className="sr-only">{`nível ${level}`}</span>
        </>
      )}
    </span>
  )
}
