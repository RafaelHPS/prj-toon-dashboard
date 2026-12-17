import { getFormationLabel } from '@/features/matches/utils/group-games.util'

import styles from './FormationBadge.module.css'

interface FormationBadgeProps {
  /** Number of friends on the team, the player included. */
  size: number
}

/** "Dupla", "Trio"… pill with a people icon. */
export function FormationBadge({ size }: FormationBadgeProps): React.JSX.Element {
  return (
    <span className={styles.badge}>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
      {getFormationLabel(size)}
    </span>
  )
}
