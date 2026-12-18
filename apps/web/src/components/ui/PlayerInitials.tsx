import { getInitials } from '@/components/ui/ProfileAvatar'

import styles from './PlayerInitials.module.css'

interface PlayerInitialsProps {
  names: readonly string[]
}

/** Overlapping initials of a formation ("KZ LU"); decorative, names are always written nearby. */
export function PlayerInitials({ names }: PlayerInitialsProps): React.JSX.Element {
  return (
    <span className={styles.stack} aria-hidden="true">
      {names.map((name) => (
        <span key={name} className={styles.initials}>
          {getInitials(name)}
        </span>
      ))}
    </span>
  )
}
