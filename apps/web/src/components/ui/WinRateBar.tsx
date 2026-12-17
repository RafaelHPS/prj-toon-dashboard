import styles from './WinRateBar.module.css'

interface WinRateBarProps {
  winRate: number
  width?: number
}

const WIN_RATE_THRESHOLD = 0.5

/** Decorative bar; the percentage is always rendered as text next to it. */
export function WinRateBar({ winRate, width = 72 }: WinRateBarProps): React.JSX.Element {
  const fillColor = winRate >= WIN_RATE_THRESHOLD ? 'var(--color-win)' : 'var(--color-loss)'
  return (
    <span className={styles.track} style={{ width }} aria-hidden="true">
      <span
        className={styles.fill}
        style={{ width: `${Math.round(winRate * 100)}%`, background: fillColor }}
      />
    </span>
  )
}
