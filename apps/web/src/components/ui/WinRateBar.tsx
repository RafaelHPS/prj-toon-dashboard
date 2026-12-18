import styles from './WinRateBar.module.css'

interface WinRateBarProps {
  winRate: number
  width?: number | string
  /** Shows wins (blue) and losses (red) side by side instead of a single fill. */
  split?: boolean
}

const WIN_RATE_THRESHOLD = 0.5

/** Decorative bar; the percentage is always rendered as text next to it. */
export function WinRateBar({
  winRate,
  width = 72,
  split = false,
}: WinRateBarProps): React.JSX.Element {
  const winPercent = `${Math.round(winRate * 100)}%`
  if (split) {
    return (
      <span className={styles.split} style={{ width }} aria-hidden="true">
        <span style={{ width: winPercent, background: 'var(--color-win)' }} />
        <span style={{ flex: 1, background: 'var(--color-loss)' }} />
      </span>
    )
  }
  const fillColor = winRate >= WIN_RATE_THRESHOLD ? 'var(--color-win)' : 'var(--color-loss)'
  return (
    <span className={styles.track} style={{ width }} aria-hidden="true">
      <span className={styles.fill} style={{ width: winPercent, background: fillColor }} />
    </span>
  )
}
