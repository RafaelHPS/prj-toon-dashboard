import { cx } from '@/utils/class-names.util'

import styles from './ResultBadge.module.css'

interface ResultBadgeProps {
  isWin: boolean
  isRemake?: boolean
  /** Overrides the default "Vitória"/"Derrota" text, e.g. "Vitória do grupo". */
  text?: string
}

/** Win/loss pill: always icon + text, never color alone (WCAG 1.4.1). */
export function ResultBadge({
  isWin,
  isRemake = false,
  text,
}: ResultBadgeProps): React.JSX.Element {
  if (isRemake) return <span className={cx(styles.badge, styles.remake)}>Refeita</span>

  return (
    <span className={cx(styles.badge, isWin ? styles.win : styles.loss)}>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {isWin ? <path d="M20 6 9 17l-5-5" /> : <path d="M18 6 6 18M6 6l12 12" />}
      </svg>
      {text ?? (isWin ? 'Vitória' : 'Derrota')}
    </span>
  )
}
